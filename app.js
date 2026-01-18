class App {
    constructor() {
        this.container = document.getElementById('view-container');
        if(!localStorage.getItem('cafeiq_user')) window.location.href = 'auth.html';
        this.init();
    }
    init() {
        window.Store.init();
        this.setupNav();
        window.Components.setupModals(window.Store);
        window.Store.subscribe(() => { this.render(this.currentView || 'overview'); });
        this.render('overview');
        document.getElementById('script-toggle').onclick = () => document.getElementById('script-overlay').classList.toggle('hidden');
        document.getElementById('close-script').onclick = () => document.getElementById('script-overlay').classList.add('hidden');
        document.getElementById('start-tour-btn').onclick = window.Components.startTour;
        document.getElementById('current-date').innerText = new Date().toLocaleDateString('en-IN');
        document.getElementById('cafe-selector').onchange = (e) => {
            window.Store.loadCafe(e.target.value);
            window.Components.showToast(`Switched to ${window.Store.state.data.name}`);
        };
        document.getElementById('simulate-sale-btn').onclick = () => {
            window.Store.simulateSale();
            window.Components.showToast("New Order Received (Zomato)!");
        };
        document.getElementById('logout-btn').onclick = () => {
            localStorage.removeItem('cafeiq_user');
            window.location.href = 'index.html';
        };
    }
    setupNav() {
        document.querySelectorAll('.nav-item').forEach(el => {
            el.onclick = (e) => {
                e.preventDefault();
                document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
                el.classList.add('active');
                this.render(el.dataset.view);
            };
        });
    }
    render(view) {
        this.currentView = view;
        window.Components.updateScript(view);
        if(window.Views[view]) { window.Views[view](this.container); } else { this.container.innerHTML = "<h2>View Not Found</h2>"; }
    }
}
document.addEventListener('DOMContentLoaded', () => { new App(); });