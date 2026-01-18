window.Components = {
    showToast(message) {
        const container = document.getElementById('toast-container');
        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.innerHTML = `<i class="fa-solid fa-check-circle" style="color:#4ade80"></i> <span>${message}</span>`;
        container.appendChild(toast);
        setTimeout(() => { toast.remove(); }, 3000);
    },
    setupModals(store) {
        const overlay = document.getElementById('modal-overlay');
        document.querySelectorAll('.close-modal').forEach(el => {
            el.addEventListener('click', () => {
                overlay.classList.add('hidden');
                document.querySelectorAll('.modal').forEach(m => m.classList.add('hidden'));
            });
        });
        document.getElementById('confirm-delivery').addEventListener('click', () => {
            const id = document.getElementById('delivery-ingredient').value;
            const qty = document.getElementById('delivery-qty').value;
            if(qty > 0) {
                store.addInventory(id, qty);
                overlay.classList.add('hidden');
                window.Components.showToast(`Stock updated`);
            }
        });
    },
    startTour() {
        const TOUR_STEPS = [
            { selector: '.kpi-value', title: 'Real-time KPIs', text: 'Monitor your Sales (Online + Offline) in real-time.' },
            { selector: '#cafe-selector', title: 'Outlet Switcher', text: 'Manage multiple outlets (Indiranagar, Koramangala, etc.) from one screen.' },
            { selector: '[data-view="predictions"]', title: 'AI Predictions', text: 'See which dishes will spike in demand this weekend.' },
            { selector: '#simulate-sale-btn', title: 'Live Simulation', text: 'Click this to simulate a new Zomato or Dine-in order.' }
        ];
        let currentStep = 0;
        const overlay = document.getElementById('tour-overlay');
        const highlight = overlay.querySelector('.tour-highlight');
        const tooltip = overlay.querySelector('.tour-tooltip');
        
        overlay.classList.remove('hidden');
        function showStep(index) {
            if(index >= TOUR_STEPS.length) { overlay.classList.add('hidden'); return; }
            const step = TOUR_STEPS[index];
            const target = document.querySelector(step.selector);
            if(!target) { showStep(index + 1); return; }
            const rect = target.getBoundingClientRect();
            highlight.style.width = `${rect.width + 10}px`;
            highlight.style.height = `${rect.height + 10}px`;
            highlight.style.top = `${rect.top - 5}px`;
            highlight.style.left = `${rect.left - 5}px`;
            tooltip.style.top = `${rect.bottom + 15}px`;
            tooltip.style.left = `${rect.left}px`;
            if(rect.top > window.innerHeight / 2) tooltip.style.top = `${rect.top - 180}px`;
            overlay.querySelector('#tour-title').innerText = step.title;
            overlay.querySelector('#tour-text').innerText = step.text;
        }
        document.getElementById('tour-next').onclick = () => showStep(++currentStep);
        document.getElementById('tour-skip').onclick = () => overlay.classList.add('hidden');
        showStep(0);
    },
    updateScript(viewName) {
        const SCRIPTS = {
            overview: "'Here we see a breakdown of Zomato vs Offline sales, plus your top moving dishes like Masala Chai.'",
            inventory: "'We auto-calculate burn rates. If Chai demand goes up, Milk stock alerts trigger automatically.'",
            predictions: "'The AI predicts a spike in Cold Coffee this weekend. It suggests ordering extra Milk and Ice Cream now.'",
            purchasing: "'One click to send a Purchase Order to your local vendor for items running low.'",
            alerts: "'Get notified if Zomato orders spike unexpectedly so your kitchen is prepared.'"
        };
        const text = SCRIPTS[viewName] || "General Pitch: 'CafeIQ brings data-driven decisions to your cafe.'";
        document.getElementById('script-text').innerText = text;
    }
};