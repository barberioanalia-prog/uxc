const INITIAL_DATA = [
  { id: 'REF-001', origin: 'Catamarca', dest: 'CABA', hospital: 'Hosp. Garrahan', pathology: 'Leucemia Linfoblástica', cost: 4500000, status: 'Activo', patientAge: 8 },
  { id: 'REF-002', origin: 'Santa Cruz', dest: 'CABA', hospital: 'Inst. Roffo', pathology: 'Ca. Pulmón', cost: 2100000, status: 'Activo', patientAge: 55 },
  { id: 'REF-003', origin: 'La Pampa', dest: 'Buenos Aires', hospital: 'Hosp. Penna (BB)', pathology: 'Ca. Mama', cost: 850000, status: 'Finalizado', patientAge: 42 },
  { id: 'REF-004', origin: 'Catamarca', dest: 'Tucumán', hospital: 'Hosp. Padilla', pathology: 'Ca. Colon', cost: 1200000, status: 'Activo', patientAge: 67 },
  { id: 'REF-005', origin: 'Formosa', dest: 'CABA', hospital: 'Hosp. Garrahan', pathology: 'Neuroblastoma', cost: 5200000, status: 'Pendiente', patientAge: 4 },
  { id: 'REF-006', origin: 'Corrientes', dest: 'CABA', hospital: 'Hosp. Garrahan', pathology: 'Leucemia', cost: 4800000, status: 'Activo', patientAge: 6 },
  { id: 'REF-007', origin: 'La Rioja', dest: 'Córdoba', hospital: 'Hosp. Privado', pathology: 'Ca. Próstata', cost: 1500000, status: 'Finalizado', patientAge: 71 },
  { id: 'REF-008', origin: 'Jujuy', dest: 'CABA', hospital: 'Inst. Roffo', pathology: 'Sarcoma', cost: 3100000, status: 'Activo', patientAge: 33 },
  { id: 'REF-009', origin: 'Tierra del Fuego', dest: 'CABA', hospital: 'Hosp. Italiano', pathology: 'Ca. Renal', cost: 2900000, status: 'Activo', patientAge: 50 },
  { id: 'REF-010', origin: 'Catamarca', dest: 'Córdoba', hospital: 'Hosp. Oncológico', pathology: 'Ca. Mama', cost: 950000, status: 'Finalizado', patientAge: 45 },
  { id: 'REF-011', origin: 'Chaco', dest: 'CABA', hospital: 'Hosp. Garrahan', pathology: 'Retinoblastoma', cost: 3800000, status: 'Activo', patientAge: 2 },
  { id: 'REF-012', origin: 'Santiago del Estero', dest: 'Tucumán', hospital: 'Hosp. Padilla', pathology: 'Ca. Cérvix', cost: 750000, status: 'Finalizado', patientAge: 38 }
];

const state = {
  activeTab: 'dashboard',
  referrals: [...INITIAL_DATA],
  showSuccess: false
};

const headerTitle = document.getElementById('header-title');
const dashboardView = document.getElementById('dashboard-view');
const flowsView = document.getElementById('flows-view');
const alertsView = document.getElementById('alerts-view');
const uploadView = document.getElementById('upload-view');
const alertCount = document.getElementById('alert-count');
const tabButtons = document.querySelectorAll('.tab-btn');

const formatCurrency = (amount) => `$${amount.toLocaleString('es-AR')}`;

const generateAlerts = (data) => {
  const alerts = [];
  const pedToCaba = data.filter((r) => r.dest === 'CABA' && r.patientAge < 16).length;
  if (pedToCaba > 3) {
    alerts.push({
      id: 1,
      level: 'critical',
      title: 'Sobrecarga Pediátrica en CABA',
      desc: `Se detectaron ${pedToCaba} derivaciones pediátricas activas hacia CABA. Analizar capacidad regional.`,
      action: 'Auditar rutas NOA/NEA'
    });
  }
  const catToCordoba = data.filter((r) => r.origin === 'Catamarca' && r.dest === 'Córdoba').length;
  if (catToCordoba > 1) {
    alerts.push({
      id: 2,
      level: 'warning',
      title: 'Oportunidad de Regionalización',
      desc: 'Múltiples derivaciones Catamarca -> Córdoba para patologías de media complejidad.',
      action: 'Evaluar convenio interprovincial'
    });
  }
  return alerts;
};

const aggregateFlows = (data) => {
  const map = {};
  data.forEach((r) => {
    const key = `${r.origin}->${r.dest}`;
    if (!map[key]) {
      map[key] = { from: r.origin, to: r.dest, count: 0, cost: 0 };
    }
    map[key].count += 1;
    map[key].cost += r.cost;
  });
  return Object.values(map).sort((a, b) => b.count - a.count);
};

const renderCard = ({ title, value, subtext, icon, trend, alert }) => `
  <div class="bg-white p-5 rounded-xl border ${alert ? 'border-red-200 bg-red-50/30' : 'border-slate-200'} shadow-sm">
    <div class="flex justify-between items-start mb-2">
      <div class="p-2 rounded-lg ${alert ? 'bg-red-100 text-red-600' : 'bg-indigo-50 text-indigo-600'}">
        <i data-lucide="${icon}" class="h-5 w-5"></i>
      </div>
      ${
        trend
          ? `<span class="text-xs font-medium px-2 py-0.5 rounded-full flex items-center gap-1 ${
              trend > 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
            }"><i data-lucide="trending-up" class="h-3 w-3"></i> ${Math.abs(trend)}%</span>`
          : ''
      }
    </div>
    <div class="mt-3">
      <h3 class="text-2xl font-bold text-slate-800">${value}</h3>
      <p class="text-sm font-medium text-slate-500 mb-1">${title}</p>
      <p class="text-xs text-slate-400">${subtext}</p>
    </div>
  </div>
`;

const renderFlowLine = ({ from, to, count, total }) => {
  const percentage = (count / total) * 100;
  return `
    <div class="flex items-center gap-4 py-3 group hover:bg-slate-50 p-2 rounded-lg transition-colors cursor-pointer">
      <div class="w-32 font-medium text-slate-700 text-right text-sm">${from}</div>
      <div class="flex-1 h-8 relative flex items-center">
        <div class="w-full h-1 bg-slate-100 rounded-full overflow-hidden">
          <div class="h-full bg-indigo-500 opacity-20 group-hover:opacity-100 transition-all duration-500" style="width: 100%"></div>
        </div>
        <div class="absolute h-3 w-3 bg-indigo-600 rounded-full shadow-sm top-1/2 -translate-y-1/2" style="left: ${percentage}%"></div>
        <div class="absolute top-[-16px] left-1/2 -translate-x-1/2 text-[10px] text-slate-400 font-bold bg-white px-1">
          ${count} Pacientes
        </div>
      </div>
      <div class="w-32 font-medium text-slate-700 text-left text-sm flex items-center gap-2">
        <i data-lucide="arrow-right" class="h-4 w-4 text-indigo-400"></i> ${to}
      </div>
    </div>
  `;
};

const renderDashboard = () => {
  const totalCost = state.referrals.reduce((acc, curr) => acc + curr.cost, 0);
  const activePatients = state.referrals.filter((r) => r.status === 'Activo' || r.status === 'Pendiente').length;
  const alerts = generateAlerts(state.referrals);
  const flows = aggregateFlows(state.referrals);

  dashboardView.innerHTML = `
    <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
      ${renderCard({
        title: 'Pacientes Derivados',
        value: activePatients,
        subtext: 'En tránsito o tratamiento activo',
        icon: 'ambulance',
        trend: 12
      })}
      ${renderCard({
        title: 'Costo Acumulado (Trimestre)',
        value: `$${(totalCost / 1000000).toFixed(1)}M`,
        subtext: 'Traslados + Módulos Clínicos',
        icon: 'dollar-sign',
        alert: true
      })}
      ${renderCard({
        title: 'Tiempo Prom. Gestión',
        value: '4.2 días',
        subtext: 'Desde solicitud a aceptación',
        icon: 'activity'
      })}
      ${renderCard({
        title: 'Destino Principal',
        value: 'CABA',
        subtext: '65% del volumen total',
        icon: 'building-2'
      })}
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div class="lg:col-span-2 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
        <div class="flex justify-between items-center mb-6">
          <h3 class="font-bold text-slate-800">Rutas de Mayor Volumen</h3>
          <button class="text-sm text-indigo-600 font-medium hover:underline">Ver reporte completo</button>
        </div>
        <div class="space-y-1">
          ${flows
            .slice(0, 5)
            .map((flow) => renderFlowLine({ ...flow, total: state.referrals.length }))
            .join('')}
        </div>
      </div>

      <div class="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col">
        <h3 class="font-bold text-slate-800 mb-4 flex items-center gap-2">
          <i data-lucide="alert-triangle" class="h-4 w-4 text-orange-500"></i> Alertas Activas
        </h3>
        <div class="flex-1 space-y-3">
          ${
            alerts.length
              ? alerts
                  .map(
                    (alert) => `
                      <div class="p-3 bg-red-50 border border-red-100 rounded-lg">
                        <div class="flex justify-between items-start mb-1">
                          <span class="text-[10px] font-bold uppercase text-red-600 tracking-wider bg-red-100 px-2 py-0.5 rounded">${alert.level}</span>
                          <span class="text-xs text-slate-400">Ahora</span>
                        </div>
                        <h4 class="text-sm font-bold text-slate-800 mb-1">${alert.title}</h4>
                        <p class="text-xs text-slate-600 mb-2">${alert.desc}</p>
                        <button class="w-full py-1.5 bg-white border border-red-200 text-red-600 text-xs font-bold rounded hover:bg-red-50 transition-colors">
                          ${alert.action}
                        </button>
                      </div>
                    `
                  )
                  .join('')
              : '<div class="text-center py-8 text-slate-400 text-sm">Sin alertas críticas detectadas.</div>'
          }
        </div>
      </div>
    </div>

    <div class="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
      <div class="p-6 border-b border-slate-200 flex justify-between items-center">
        <h3 class="font-bold text-slate-800">Últimas Solicitudes de Derivación</h3>
      </div>
      <table class="w-full text-sm text-left">
        <thead class="bg-slate-50 text-slate-500 font-medium border-b border-slate-200">
          <tr>
            <th class="px-6 py-3">ID</th>
            <th class="px-6 py-3">Origen</th>
            <th class="px-6 py-3">Destino</th>
            <th class="px-6 py-3">Patología</th>
            <th class="px-6 py-3">Costo Est.</th>
            <th class="px-6 py-3">Estado</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-100">
          ${state.referrals
            .slice(0, 8)
            .map(
              (row) => `
                <tr class="hover:bg-slate-50 group cursor-pointer">
                  <td class="px-6 py-4 font-medium text-slate-900 group-hover:text-indigo-600">${row.id}</td>
                  <td class="px-6 py-4">${row.origin}</td>
                  <td class="px-6 py-4 text-slate-600 flex items-center gap-2">
                    ${row.dest} <span class="text-xs text-slate-400">(${row.hospital})</span>
                  </td>
                  <td class="px-6 py-4">
                    <span class="px-2 py-1 bg-slate-100 rounded text-xs text-slate-600">${row.pathology}</span>
                  </td>
                  <td class="px-6 py-4 text-slate-600">${formatCurrency(row.cost)}</td>
                  <td class="px-6 py-4">
                    <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      row.status === 'Activo'
                        ? 'bg-blue-100 text-blue-800'
                        : row.status === 'Pendiente'
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-green-100 text-green-800'
                    }">
                      ${row.status}
                    </span>
                  </td>
                </tr>
              `
            )
            .join('')}
        </tbody>
      </table>
    </div>
  `;
};

const renderAlerts = () => {
  const alerts = generateAlerts(state.referrals);
  alertsView.innerHTML = `
    <div class="max-w-3xl mx-auto space-y-6">
      <div class="bg-indigo-600 rounded-xl p-8 text-white relative overflow-hidden">
        <div class="relative z-10">
          <h2 class="text-2xl font-bold mb-2">Motor de Inteligencia Sanitaria</h2>
          <p class="text-indigo-100 max-w-lg">
            El sistema analiza patrones en tiempo real para sugerir políticas de regionalización y detectar ineficiencias de gasto.
          </p>
        </div>
        <i data-lucide="activity" class="absolute right-[-20px] bottom-[-20px] text-indigo-500 opacity-30 h-40 w-40"></i>
      </div>

      <h3 class="text-lg font-bold text-slate-800">Alertas Activas</h3>
      ${alerts
        .map(
          (alert) => `
            <div class="bg-white border-l-4 border-red-500 p-6 rounded-r-xl shadow-sm flex gap-4">
              <div class="bg-red-50 p-3 rounded-full h-fit shrink-0">
                <i data-lucide="alert-triangle" class="text-red-500 h-6 w-6"></i>
              </div>
              <div class="flex-1">
                <div class="flex justify-between items-start">
                  <h4 class="text-lg font-bold text-slate-800">${alert.title}</h4>
                  <span class="text-xs font-bold bg-red-100 text-red-600 px-2 py-1 rounded uppercase tracking-wide">Prioridad Alta</span>
                </div>
                <p class="text-slate-600 mt-2 leading-relaxed">${alert.desc}</p>
                <div class="mt-4 pt-4 border-t border-slate-100 flex gap-3">
                  <button class="px-4 py-2 bg-red-600 text-white text-sm font-bold rounded-lg hover:bg-red-700 transition-colors">
                    ${alert.action}
                  </button>
                  <button class="px-4 py-2 bg-white border border-slate-300 text-slate-600 text-sm font-medium rounded-lg hover:bg-slate-50">
                    Ignorar
                  </button>
                </div>
              </div>
            </div>
          `
        )
        .join('')}
    </div>
  `;
};

const renderFlows = () => {
  flowsView.innerHTML = `
    <div class="h-full flex flex-col">
      <div class="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex-1 flex flex-col">
        <div class="flex justify-between items-center mb-6">
          <h3 class="text-lg font-bold text-slate-800">Matriz de Origen y Destino</h3>
          <div class="flex gap-2">
            <select class="bg-slate-50 border border-slate-200 text-sm rounded-lg p-2 outline-none focus:border-indigo-500">
              <option>Todos los orígenes</option>
              <option>NOA</option>
              <option>NEA</option>
              <option>Patagonia</option>
            </select>
          </div>
        </div>

        <div class="flex-1 flex justify-between gap-12 px-12 relative">
          <div class="w-1/4 space-y-4 z-10">
            <h4 class="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 border-b pb-2">Provincia Derivadora</h4>
            ${['Catamarca', 'Santa Cruz', 'Formosa', 'La Pampa', 'Chaco']
              .map(
                (prov) => `
                  <div class="p-3 bg-slate-50 border border-slate-200 rounded-lg text-slate-700 font-medium text-sm flex justify-between items-center group hover:border-indigo-400 hover:shadow-md transition-all cursor-pointer">
                    ${prov}
                    <i data-lucide="chevron-right" class="h-4 w-4 text-slate-300 group-hover:text-indigo-500"></i>
                  </div>
                `
              )
              .join('')}
          </div>

          <div class="flex-1 flex items-center justify-center opacity-20 pointer-events-none">
            <i data-lucide="activity" class="h-24 w-24 text-indigo-500"></i>
          </div>

          <div class="w-1/4 space-y-4 z-10">
            <h4 class="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 border-b pb-2 text-right">Centro Receptor</h4>
            ${['Hosp. Garrahan (CABA)', 'Inst. Roffo (CABA)', 'Hosp. Padilla (Tucumán)', 'Hosp. Privado (Cba)']
              .map(
                (hosp) => `
                  <div class="p-3 bg-indigo-50 border border-indigo-100 rounded-lg text-indigo-900 font-medium text-sm text-right shadow-sm">
                    ${hosp}
                  </div>
                `
              )
              .join('')}
          </div>
        </div>

        <div class="mt-8 bg-amber-50 border border-amber-200 rounded-lg p-4 flex items-start gap-3">
          <i data-lucide="alert-triangle" class="text-amber-600 shrink-0 h-5 w-5"></i>
          <div>
            <h4 class="text-sm font-bold text-amber-800">Insight Automático</h4>
            <p class="text-xs text-amber-700 mt-1">
              El 60% de las derivaciones de <strong>Catamarca</strong> se dirigen a centros fuera de su región natural (NOA), aumentando el costo logístico en un 45% respecto al promedio nacional.
            </p>
          </div>
        </div>
      </div>
    </div>
  `;
};

const renderUpload = () => {
  uploadView.innerHTML = `
    <div class="max-w-4xl mx-auto space-y-8">
      ${
        state.showSuccess
          ? `
            <div class="bg-emerald-100 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-lg flex items-center gap-2">
              <i data-lucide="check-circle-2" class="h-5 w-5"></i>
              <span class="font-bold">Solicitud registrada con éxito.</span> El tablero ha sido actualizado.
            </div>
          `
          : ''
      }

      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div class="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <div class="flex items-center gap-3 mb-6 border-b border-slate-100 pb-4">
            <div class="bg-emerald-100 p-2 rounded-lg text-emerald-600">
              <i data-lucide="plus" class="h-5 w-5"></i>
            </div>
            <div>
              <h3 class="font-bold text-slate-800">Nueva Derivación Individual</h3>
              <p class="text-xs text-slate-500">Carga manual de solicitud urgente</p>
            </div>
          </div>

          <form id="referral-form" class="space-y-4">
            <div class="grid grid-cols-2 gap-4">
              <div class="space-y-1">
                <label class="text-xs font-bold text-slate-500 uppercase">Origen</label>
                <select name="origin" class="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:border-indigo-500 outline-none">
                  <option>Catamarca</option>
                  <option>Chaco</option>
                  <option>Corrientes</option>
                  <option>Formosa</option>
                  <option>Jujuy</option>
                  <option>Santa Cruz</option>
                </select>
              </div>
              <div class="space-y-1">
                <label class="text-xs font-bold text-slate-500 uppercase">Destino</label>
                <select name="dest" class="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:border-indigo-500 outline-none">
                  <option>CABA</option>
                  <option>Córdoba</option>
                  <option>Tucumán</option>
                  <option>Buenos Aires</option>
                </select>
              </div>
            </div>

            <div class="space-y-1">
              <label class="text-xs font-bold text-slate-500 uppercase">Institución Receptora</label>
              <select name="hospital" class="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:border-indigo-500 outline-none">
                <option>Hosp. Garrahan</option>
                <option>Inst. Roffo</option>
                <option>Hosp. Italiano</option>
                <option>Hosp. Padilla</option>
                <option>Hosp. Privado</option>
              </select>
            </div>

            <div class="grid grid-cols-2 gap-4">
              <div class="space-y-1">
                <label class="text-xs font-bold text-slate-500 uppercase">Edad Paciente</label>
                <input type="number" name="patientAge" placeholder="Ej: 8" class="w-full p-2 border border-slate-200 rounded-lg text-sm focus:border-indigo-500 outline-none" />
              </div>
              <div class="space-y-1">
                <label class="text-xs font-bold text-slate-500 uppercase">Costo Est. ($)</label>
                <input type="number" name="cost" placeholder="Ej: 450000" class="w-full p-2 border border-slate-200 rounded-lg text-sm focus:border-indigo-500 outline-none" />
              </div>
            </div>

            <div class="space-y-1">
              <label class="text-xs font-bold text-slate-500 uppercase">Patología / Diagnóstico</label>
              <input type="text" name="pathology" placeholder="Ej: Leucemia Aguda" class="w-full p-2 border border-slate-200 rounded-lg text-sm focus:border-indigo-500 outline-none" />
            </div>

            <button type="submit" class="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg transition-colors flex items-center justify-center gap-2 mt-4">
              <i data-lucide="save" class="h-4 w-4"></i> Registrar Solicitud
            </button>
          </form>
        </div>

        <div class="flex flex-col gap-6">
          <div class="bg-white p-6 rounded-xl border border-slate-200 shadow-sm border-dashed border-2 flex-1 flex flex-col items-center justify-center text-center hover:bg-slate-50 transition-colors cursor-pointer group">
            <div class="bg-indigo-50 p-4 rounded-full mb-4 group-hover:scale-110 transition-transform">
              <i data-lucide="file-spreadsheet" class="text-indigo-500 h-8 w-8"></i>
            </div>
            <h3 class="font-bold text-slate-800">Carga Masiva (Excel/CSV)</h3>
            <p class="text-sm text-slate-500 mt-1 max-w-xs">Arrastra aquí tus planillas mensuales para actualización por lotes.</p>
            <button class="mt-4 text-indigo-600 text-sm font-bold hover:underline">Descargar plantilla.csv</button>
          </div>

          <div class="bg-blue-50 p-5 rounded-xl border border-blue-100">
            <h4 class="font-bold text-blue-900 text-sm mb-2 flex items-center gap-2">
              <i data-lucide="activity" class="h-4 w-4"></i> Impacto en Tiempo Real
            </h4>
            <p class="text-xs text-blue-800 leading-relaxed">
              Toda información cargada aquí impacta inmediatamente en los indicadores del Dashboard y recalcula las alertas sanitarias.
            </p>
          </div>
        </div>
      </div>
    </div>
  `;

  const form = document.getElementById('referral-form');
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const formData = new FormData(form);
    const newReferral = {
      id: `REF-${String(state.referrals.length + 1).padStart(3, '0')}`,
      origin: formData.get('origin'),
      dest: formData.get('dest'),
      hospital: formData.get('hospital'),
      pathology: formData.get('pathology') || 'Sin especificar',
      cost: Number(formData.get('cost')) || 0,
      status: 'Pendiente',
      patientAge: Number(formData.get('patientAge')) || 30
    };

    state.referrals = [newReferral, ...state.referrals];
    state.showSuccess = true;
    render();
    setTimeout(() => {
      state.showSuccess = false;
      render();
    }, 3000);
    form.reset();
  });
};

const setActiveTab = (tab) => {
  state.activeTab = tab;
  render();
};

const render = () => {
  headerTitle.textContent =
    state.activeTab === 'dashboard'
      ? 'Tablero de Control'
      : state.activeTab === 'flows'
        ? 'Análisis de Flujos de Derivación'
        : state.activeTab === 'alerts'
          ? 'Centro de Alertas Sanitarias'
          : 'Ingesta de Datos';

  const views = {
    dashboard: dashboardView,
    flows: flowsView,
    alerts: alertsView,
    upload: uploadView
  };

  Object.entries(views).forEach(([key, view]) => {
    view.classList.toggle('hidden', key !== state.activeTab);
  });

  tabButtons.forEach((btn) => {
    const isActive = btn.dataset.tab === state.activeTab;
    btn.classList.remove('bg-indigo-600', 'bg-emerald-600', 'text-white', 'text-emerald-400');
    if (btn.dataset.tab === 'upload') {
      if (isActive) {
        btn.classList.add('bg-emerald-600', 'text-white');
      } else {
        btn.classList.add('text-emerald-400');
      }
    } else if (isActive) {
      btn.classList.add('bg-indigo-600', 'text-white');
    }
    btn.classList.add('hover:bg-slate-800');
  });

  const alerts = generateAlerts(state.referrals);
  if (alerts.length > 0) {
    alertCount.textContent = alerts.length;
    alertCount.classList.remove('hidden');
  } else {
    alertCount.classList.add('hidden');
  }

  renderDashboard();
  renderAlerts();
  renderFlows();
  renderUpload();

  lucide.createIcons();
};

const bindTabs = () => {
  tabButtons.forEach((btn) => {
    btn.addEventListener('click', () => setActiveTab(btn.dataset.tab));
  });
};

bindTabs();
render();
