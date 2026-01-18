const RAW_DATA = {
    brew_bun: {
        name: "Brew & Bun (Indiranagar)",
        kpi: { 
            sales: 28500, 
            orders: 142, 
            avgTicket: 200, 
            margin: 62,
            onlineSplit: { zomato: 45, swiggy: 30, offline: 25 }
        },
        salesHistory: [18000, 19500, 21000, 20500, 32000, 35000, 31000, 19000, 20500, 22000, 24000, 34000, 38000, 28500],
        topItems: [
            { name: "Masala Chai", sold: 120, trend: "up", revenue: 4800, ingredients: ["Milk", "Tea Powder", "Ginger"] },
            { name: "Bun Maska", sold: 85, trend: "stable", revenue: 5100, ingredients: ["Bun", "Butter"] },
            { name: "Chicken Sandwich", sold: 40, trend: "up", revenue: 8000, ingredients: ["Bread", "Chicken", "Mayo"] },
            { name: "Cold Coffee", sold: 35, trend: "spike", revenue: 5250, ingredients: ["Milk", "Coffee", "Sugar", "Ice Cream"] }
        ],
        inventory: [
            { id: 101, name: "Full Cream Milk", unit: "L", qty: 12, burn: 15, lead: 1, price: 65 },
            { id: 102, name: "Coffee Beans", unit: "kg", qty: 3.5, burn: 0.8, lead: 3, price: 800 },
            { id: 103, name: "Tea Powder", unit: "kg", qty: 2.0, burn: 0.5, lead: 2, price: 400 },
            { id: 104, name: "Sandwich Bread", unit: "pck", qty: 8, burn: 10, lead: 1, price: 40 },
            { id: 105, name: "Fresh Chicken", unit: "kg", qty: 2.5, burn: 3.0, lead: 1, price: 220 },
            { id: 106, name: "Butter", unit: "kg", qty: 1.5, burn: 1.0, lead: 2, price: 540 }
        ],
        alerts: [
            { id: 1, type: "critical", msg: "Milk running low (0.8 days left) - High Chai demand", date: "Today" },
            { id: 2, type: "warning", msg: "Cold Coffee orders spiking (+20% on Zomato)", date: "Yesterday" }
        ]
    },
    beanbox: {
        name: "BeanBox (Koramangala)",
        kpi: { 
            sales: 18500, 
            orders: 90, 
            avgTicket: 205, 
            margin: 68,
            onlineSplit: { zomato: 60, swiggy: 10, offline: 30 }
        },
        salesHistory: [12000, 13000, 12500, 14000, 20000, 22000, 18000, 12500, 13000, 15000, 16000, 21000, 24000, 18500],
        topItems: [
            { name: "Cappuccino", sold: 60, trend: "up", revenue: 9000, ingredients: ["Milk", "Coffee Beans"] }
        ],
        inventory: [
            { id: 101, name: "Full Cream Milk", unit: "L", qty: 40, burn: 10, lead: 1, price: 65 },
            { id: 102, name: "Coffee Beans", unit: "kg", qty: 10, burn: 1.5, lead: 3, price: 800 }
        ],
        alerts: []
    },
    cafenook: {
        name: "Cafe Nook (Whitefield)",
        kpi: { 
            sales: 45000, 
            orders: 210, 
            avgTicket: 214, 
            margin: 55,
            onlineSplit: { zomato: 20, swiggy: 20, offline: 60 }
        },
        salesHistory: [30000, 32000, 31000, 35000, 48000, 52000, 45000, 31000, 33000, 34000, 38000, 50000, 55000, 45000],
        topItems: [],
        inventory: [
             { id: 101, name: "Full Cream Milk", unit: "L", qty: 5, burn: 25, lead: 1, price: 65 }
        ],
        alerts: [{id: 1, type: "critical", msg: "Milk Emergency", date: "Now"}]
    }
};

window.Store = {
    state: { currentCafe: 'brew_bun', data: null, demandMultiplier: 1.0 },
    listeners: [],
    init() { this.loadCafe(this.state.currentCafe); },
    subscribe(cb) { this.listeners.push(cb); },
    notify() { this.listeners.forEach(cb => cb(this.state)); },
    loadCafe(key) {
        this.state.currentCafe = key;
        this.state.data = JSON.parse(JSON.stringify(RAW_DATA[key]));
        this.state.demandMultiplier = 1.0;
        this.notify();
    },
    setDemandMultiplier(val) {
        this.state.demandMultiplier = parseFloat(val);
        this.notify();
    },
    addInventory(id, qty) {
        const item = this.state.data.inventory.find(i => i.id == id);
        if (item) {
            item.qty += parseFloat(qty);
            this.state.data.alerts = this.state.data.alerts.filter(a => !a.msg.includes(item.name));
            this.notify();
        }
    },
    simulateSale() {
        const kpi = this.state.data.kpi;
        const saleAmt = Math.floor(Math.random() * 350) + 150;
        kpi.sales += saleAmt; 
        kpi.orders += 1;
        this.state.data.inventory.forEach(i => {
            if(Math.random() > 0.6) i.qty = Math.max(0, i.qty - (i.burn * 0.02)); 
        });
        if(this.state.data.topItems.length > 0) {
            this.state.data.topItems[0].sold += 1;
            this.state.data.topItems[0].revenue += saleAmt;
        }
        this.notify();
    },
    getInventoryWithMath() {
        return this.state.data.inventory.map(item => {
            const adjustedBurn = item.burn * this.state.demandMultiplier;
            const daysLeft = adjustedBurn > 0 ? item.qty / adjustedBurn : 999;
            let status = daysLeft < 1 ? 'critical' : (daysLeft < 2 ? 'low' : 'ok');
            const reorderPoint = (item.lead * adjustedBurn) + (adjustedBurn * 0.5);
            const suggestReorder = item.qty < reorderPoint;
            const reorderQty = Math.ceil(reorderPoint + adjustedBurn*2 - item.qty);
            return { ...item, daysLeft, status, suggestReorder, reorderQty, adjustedBurn };
        });
    }
};