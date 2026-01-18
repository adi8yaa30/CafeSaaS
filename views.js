const formatINR = (amt) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amt);

window.Views = {
    overview(container) {
        const data = window.Store.state.data;
        const kpi = data.kpi;
        const topItems = data.topItems || [];
        container.innerHTML = `
            <h2>Dashboard Overview</h2><br>
            <div class="grid-4">
                <div class="card"><div class="kpi-title">Today's Sales</div><div class="kpi-value">${formatINR(kpi.sales)}</div><div class="kpi-trend trend-up"><i class="fa-solid fa-arrow-trend-up"></i> 12% vs last week</div></div>
                <div class="card"><div class="kpi-title">Total Orders</div><div class="kpi-value">${kpi.orders}</div><div class="kpi-trend trend-up"><i class="fa-solid fa-arrow-trend-up"></i> 8% vs last week</div></div>
                <div class="card"><div class="kpi-title">Avg Order Value</div><div class="kpi-value">${formatINR(kpi.avgTicket)}</div><div class="kpi-trend trend-down"><i class="fa-solid fa-arrow-trend-down"></i> ₹12</div></div>
                <div class="card"><div class="kpi-title">Gross Margin</div><div class="kpi-value">${kpi.margin}%</div><div class="kpi-trend trend-up"><i class="fa-solid fa-check"></i> Healthy</div></div>
            </div>
            <div class="grid-2">
                <div class="card"><h3>14-Day Sales Trend</h3><div style="height:250px;"><canvas id="chart-revenue"></canvas></div></div>
                <div class="card"><h3>Sales Channels (Online vs Offline)</h3><div style="height:250px; position:relative;"><canvas id="chart-channels"></canvas></div></div>
            </div>
            <div class="card">
                <h3>🏆 Best Selling Dishes & Inventory Impact</h3>
                <p style="color:var(--text-muted); font-size:0.9rem; margin-bottom:1rem;">Top movers today and the ingredients they are consuming.</p>
                <div class="table-container">
                    <table>
                        <thead><tr><th>Dish Name</th><th>Orders</th><th>Revenue</th><th>Ingredients Consumed</th><th>Trend</th></tr></thead>
                        <tbody>${topItems.map(item => `
                            <tr>
                                <td style="font-weight:600;">${item.name}</td>
                                <td>${item.sold}</td>
                                <td>${formatINR(item.revenue)}</td>
                                <td><span style="font-size:0.85rem; color:var(--text-muted);">${item.ingredients.join(', ')}</span></td>
                                <td>${item.trend === 'up' ? '<span class="pill pill-ok">Trending Up</span>' : item.trend === 'spike' ? '<span class="pill pill-critical">Spike!</span>' : '<span class="pill" style="background:#f1f5f9;color:#64748b">Stable</span>'}</td>
                            </tr>`).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
        setTimeout(() => {
            if(window.myRevenueChart) window.myRevenueChart.destroy();
            const ctx1 = document.getElementById('chart-revenue');
            if(ctx1) {
                window.myRevenueChart = new Chart(ctx1, {
                    type: 'line',
                    data: {
                        labels: ['Mon','Tue','Wed','Thu','Fri','Sat','Sun','Mon','Tue','Wed','Thu','Fri','Sat','Sun'],
                        datasets: [{ label: 'Daily Sales (₹)', data: data.salesHistory, borderColor: '#4F46E5', fill: true, backgroundColor: 'rgba(79, 70, 229, 0.1)', tension: 0.4 }]
                    },
                    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, ticks: { callback: (val) => '₹' + val/1000 + 'k' } } } }
                });
            }
            if(window.myChannelChart) window.myChannelChart.destroy();
            const ctx2 = document.getElementById('chart-channels');
            if(ctx2) {
                const split = kpi.onlineSplit;
                window.myChannelChart = new Chart(ctx2, {
                    type: 'doughnut',
                    data: { labels: ['Zomato', 'Swiggy', 'Dine-in/Takeaway'], datasets: [{ data: [split.zomato, split.swiggy, split.offline], backgroundColor: ['#E23744', '#FC8019', '#4F46E5'], borderWidth: 0 }] },
                    options: { responsive: true, maintainAspectRatio: false, cutout: '70%', plugins: { legend: { position: 'right' } } }
                });
            }
        }, 50);
    },
    inventory(container) {
        const items = window.Store.getInventoryWithMath();
        const rows = items.map(i => {
            const w = Math.min((i.daysLeft / 5) * 100, 100);
            const c = i.status === 'critical' ? '#EF4444' : (i.status === 'low' ? '#F59E0B' : '#10B981');
            return `<tr><td><strong>${i.name}</strong></td><td>${i.qty.toFixed(1)} ${i.unit}</td><td>${i.adjustedBurn.toFixed(1)} ${i.unit}/day</td><td><div style="font-size:0.8rem; margin-bottom:4px;">${i.daysLeft.toFixed(1)} Days Left</div><div class="progress-bar-bg"><div class="progress-bar-fill" style="width:${w}%; background:${c}"></div></div></td><td><span class="pill pill-${i.status}">${i.status}</span></td></tr>`;
        }).join('');
        container.innerHTML = `<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:1rem;"><h2>Inventory Tracking</h2><button class="btn btn-primary btn-sm" id="btn-add-delivery"><i class="fa-solid fa-plus"></i> Add Delivery</button></div><div class="card table-container"><table><thead><tr><th>Ingredient</th><th>On Hand</th><th>Burn Rate</th><th>Days Left</th><th>Status</th></tr></thead><tbody>${rows}</tbody></table></div>`;
        document.getElementById('btn-add-delivery').addEventListener('click', () => {
            document.getElementById('delivery-ingredient').innerHTML = window.Store.state.data.inventory.map(i => `<option value="${i.id}">${i.name}</option>`).join('');
            document.getElementById('modal-delivery').classList.remove('hidden');
            document.getElementById('modal-overlay').classList.remove('hidden');
        });
    },
    predictions(container) {
        const items = window.Store.getInventoryWithMath();
        const topDishes = window.Store.state.data.topItems || [];
        const spikingDishes = topDishes.filter(d => d.trend === 'spike' || d.trend === 'up');
        const suggestions = items.filter(i => i.suggestReorder).map(i => {
            const usedIn = topDishes.filter(d => d.ingredients.includes(i.name.split(' ')[1]) || d.ingredients.includes(i.name)).map(d => d.name);
            const usageText = usedIn.length > 0 ? `Used in <strong>${usedIn.join(', ')}</strong>` : "Basic staple";
            return `<div class="card" style="border-left:4px solid var(--primary); display:flex; flex-direction:column; justify-content:space-between;"><div><h4>Reorder ${i.name}</h4><p style="color:var(--text-muted);font-size:0.9rem;margin:0.5rem 0;">Stock runs out in <strong>${i.daysLeft.toFixed(1)} days</strong>.</p><p style="font-size:0.8rem; color:#64748b; margin-bottom:1rem;">${usageText}</p></div><div style="display:flex;justify-content:space-between; align-items:center; border-top:1px solid #f1f5f9; padding-top:10px;"><strong>Order: ${i.reorderQty} ${i.unit}</strong><button class="btn btn-sm btn-outline">Add to PO</button></div></div>`;
        }).join('');
        const spikeAlerts = spikingDishes.map(d => `<div class="card" style="background:#FEF3C7; border:1px solid #F59E0B;"><h4 style="color:#92400E"><i class="fa-solid fa-arrow-trend-up"></i> High Demand: ${d.name}</h4><p style="font-size:0.9rem; color:#92400E; margin-top:0.5rem;">Sales are up 20% on Zomato. Ensure you have enough <strong>${d.ingredients.join(', ')}</strong>.</p></div>`).join('');
        container.innerHTML = `<h2>AI Forecasting</h2><br><div class="grid-3-1"><div style="grid-column: span 3;"><div class="card" style="background: linear-gradient(135deg, #4F46E5, #6366f1); color: white; margin-bottom:1.5rem;"><h3>Demand Simulator (What-If?)</h3><p style="opacity:0.9">Adjust slider to simulate demand spikes (e.g., Weekend Rush).</p><div class="slider-container"><input type="range" class="range-slider" min="0.5" max="2.0" step="0.1" value="${window.Store.state.demandMultiplier}" id="demand-slider"></div><div style="display:flex;justify-content:space-between;"><span>Low Demand (-50%)</span><span id="slider-val" style="font-weight:700;">${(window.Store.state.demandMultiplier*100).toFixed(0)}% (Current)</span><span>Weekend Rush (+100%)</span></div></div>${spikeAlerts ? `<h3 style="margin-bottom:1rem;">⚠️ Predicted Demand Spikes</h3><div class="grid-2" style="margin-bottom:2rem;">${spikeAlerts}</div>` : ''}<h3 style="margin-bottom:1rem;">Smart Reorder Suggestions</h3><div class="grid-2">${suggestions || '<div class="card">✅ Stock levels are healthy. No immediate actions.</div>'}</div></div></div>`;
        document.getElementById('demand-slider').addEventListener('input', (e) => {
            window.Store.setDemandMultiplier(e.target.value);
            document.getElementById('slider-val').innerText = `${(e.target.value * 100).toFixed(0)}%`;
        });
    },
    alerts(container) {
        const alerts = window.Store.state.data.alerts.map(a => `<div class="timeline-item alert-${a.type}"><strong>${a.msg}</strong><br><small style="color:var(--text-muted);">${a.date}</small><div class="timeline-actions"><button class="btn btn-sm btn-primary">Mark Done</button><button class="btn btn-sm btn-outline">Snooze</button></div></div>`).join('');
        container.innerHTML = `<h2>Alerts & Notifications</h2><br><div class="card" style="max-width:600px;">${alerts || 'No active alerts.'}</div>`;
    },
    purchasing(container) {
        const items = window.Store.getInventoryWithMath().filter(i => i.suggestReorder);
        const rows = items.map(i => `<tr><td>${i.name}</td><td>${i.reorderQty} ${i.unit}</td><td>${formatINR(i.price * i.reorderQty)}</td><td>Local Vendor</td><td><button class="btn btn-sm btn-primary">Send PO</button></td></tr>`).join('');
        const totalCost = items.reduce((acc, i) => acc + (i.price * i.reorderQty), 0);
        container.innerHTML = `<h2>Purchase List</h2><br><div class="card table-container"><table><thead><tr><th>Item</th><th>Qty to Order</th><th>Est. Cost</th><th>Supplier</th><th>Action</th></tr></thead><tbody>${rows || '<tr><td colspan="5" style="text-align:center">No items to order right now.</td></tr>'}</tbody></table></div>${items.length > 0 ? `<div style="text-align:right; margin-top:1rem;"><h3>Total Est. Cost: ${formatINR(totalCost)}</h3></div>` : ''}`;
    }
};