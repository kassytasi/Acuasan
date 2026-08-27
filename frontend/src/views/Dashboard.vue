<template>
  <div>
    <div class="bg-glow glow-blue"></div>
    <div class="bg-glow glow-green"></div>

    <!-- Navbar -->
    <header class="navbar">
      <div style="display: flex; align-items: center; gap: 12px; cursor: pointer;" @click="fetchDocuments">
        <svg width="240" height="60" viewBox="0 0 460 120" fill="none">
          <defs>
            <linearGradient id="dbWG" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#00C4FF"></stop>
              <stop offset="50%" stop-color="#0266B3"></stop>
              <stop offset="100%" stop-color="#003B73"></stop>
            </linearGradient>
            <linearGradient id="dbLG" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stop-color="#059669"></stop>
              <stop offset="50%" stop-color="#10B981"></stop>
              <stop offset="100%" stop-color="#34D399"></stop>
            </linearGradient>
          </defs>
          <g transform="translate(15,10)">
            <circle cx="50" cy="50" r="45" fill="#0266B3" opacity="0.08"></circle>
            <path d="M50,8 C50,8 20,48 20,70 C20,86.5 33.5,100 50,100 C66.5,100 80,86.5 80,70 C80,48 50,8 50,8Z" fill="url(#dbWG)"></path>
            <path d="M50,18 C50,18 28,52 28,70 C28,82 38,92 50,92 C42,88 36,78 36,68 C36,52 50,30 50,18Z" fill="#FFF" opacity="0.38"></path>
            <path d="M38,62 C45,50 65,48 76,58 C85,67 78,85 64,92 C56,86 48,76 38,62Z" fill="url(#dbLG)"></path>
            <circle cx="42" cy="40" r="3.5" fill="#FFF" opacity="0.85"></circle>
          </g>
          <text x="130" y="52" font-family="Outfit,sans-serif" font-weight="900" font-size="46" fill="#0266B3">ACUASAN</text>
          <text x="368" y="36" font-family="Outfit,sans-serif" font-weight="800" font-size="16" fill="#10B981">E.S.P.</text>
          <text x="132" y="78" font-family="Plus Jakarta Sans,sans-serif" font-weight="800" font-size="16" fill="#64748B" letter-spacing="2">SAN GIL • SANTANDER</text>
          <text x="132" y="98" font-family="Plus Jakarta Sans,sans-serif" font-weight="700" font-size="13.5" fill="#0EA5E9">ACUEDUCTO • ALCANTARILLADO • ASEO</text>
        </svg>
      </div>

      <!-- Acciones de Navegación -->
      <div class="nav-actions">
        <button
          v-if="currentUser?.role === 'administrador' || currentUser?.role === 'secretaria'"
          @click="openSingleUpload(1)"
          class="btn btn-primary btn-sm"
        >
          + Subir PDF
        </button>

        <button
          v-if="currentUser?.role === 'administrador' || currentUser?.role === 'secretaria'"
          @click="openBatchUploadModal"
          class="btn btn-secondary btn-sm"
        >
          📁 Cargar Lote / Carpeta
        </button>
        
        <router-link
          v-if="currentUser?.role === 'administrador'"
          to="/usuarios"
          class="btn btn-outline btn-sm"
        >
          👥 Usuarios
        </router-link>

        <button @click="handleToggleTheme" class="btn btn-outline btn-sm">🌓</button>

        <div style="display: flex; align-items: center; gap: 8px; margin-left: 8px;">
          <div style="text-align: right;">
            <div style="font-weight: 700; font-size: 0.85rem;">{{ currentUser?.name || 'Usuario' }}</div>
            <div style="font-size: 0.72rem; color: #64748b;">{{ currentUser?.role || 'Funcionario' }}</div>
          </div>
          <button @click="handleLogout" class="btn btn-outline btn-sm" style="color: #ef4444;">Salir</button>
        </div>
      </div>
    </header>

    <!-- Contenido Principal -->
    <main class="app-container">
      <!-- 1. Barra de Vigencias (Años 2025+) -->
      <div class="glass-panel" style="padding: 14px 18px; margin-bottom: 20px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
          <span style="font-size: 0.8rem; font-weight: 800; color: #64748b; text-transform: uppercase;">
            Vigencias del Archivo Digital · Años 2025 en adelante
          </span>
          <span style="font-size: 0.8rem; color: var(--color-primary); font-weight: 700;">
            Seleccionado: {{ selectedYear }}
          </span>
        </div>

        <div class="years-row">
          <div
            v-for="year in availableYears"
            :key="year"
            class="year-tab"
            :class="{ active: selectedYear === year }"
            @click="setYear(year)"
          >
            <div style="font-size: 1.2rem; font-weight: 800;">{{ year }}</div>
            <span
              class="badge"
              :class="selectedYear === year ? 'badge-primary' : (getYearPdfCount(year) > 0 ? 'badge-secondary' : 'badge-dark')"
              style="margin-top: 4px;"
            >
              {{ getYearPdfCount(year) > 0 ? `📁 ${getYearPdfCount(year)} PDFs` : 'Disponible' }}
            </span>
          </div>
        </div>
      </div>

      <!-- 2. Banner de Información -->
      <div class="glass-panel" style="padding: 20px 24px; margin-bottom: 20px; border-left: 5px solid var(--color-primary); display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 16px;">
        <div>
          <div style="display: flex; gap: 8px; margin-bottom: 6px;">
            <span class="badge badge-primary">Vigencia {{ selectedYear }}</span>
            <span class="badge badge-secondary">San Gil · Santander</span>
            <span class="badge badge-dark">Convenio SENA</span>
          </div>
          <h1 style="font-size: 1.5rem; color: var(--color-primary); margin: 0;">
            Archivo Digital — {{ currentMonthName }} de {{ selectedYear }}
          </h1>
          <p style="color: #64748b; font-size: 0.88rem; margin-top: 4px;">
            Control y consulta diaria de documentos digitalizados día a día (Vue 3 SFC).
          </p>
        </div>

        <div style="text-align: right;">
          <button @click="fetchDocuments(true)" class="btn btn-outline btn-sm">🔄 Actualizar</button>
        </div>
      </div>

      <!-- 3. Selector de Meses Reactivo -->
      <div class="months-row">
        <div
          v-for="m in monthsList"
          :key="m.code"
          class="month-tab"
          :class="{ active: selectedMonth === m.code }"
          @click="setMonth(m.code)"
        >
          <div style="font-weight: 700;">{{ m.short }}</div>
          <div style="font-size: 0.72rem; opacity: 0.85;">{{ m.name }}</div>
          <span
            class="badge"
            :class="selectedMonth === m.code ? 'badge-primary' : 'badge-dark'"
            style="margin-top: 4px;"
          >
            {{ m.count }}
          </span>
        </div>
      </div>

      <!-- 4. Resumen de KPIs Reactivo -->
      <div class="kpi-grid">
        <div class="glass-panel kpi-card">
          <div>
            <div style="font-size: 0.75rem; font-weight: 800; color: #64748b; text-transform: uppercase;">Días con PDF</div>
            <div class="kpi-value" style="color: var(--color-primary);">{{ monthStats.completedDays }} / {{ monthStats.totalDays }}</div>
            <div style="font-size: 0.75rem; color: #10B981; font-weight: 700;">
              {{ Math.round(monthStats.completionPct * 100) }}% del mes
            </div>
          </div>
          <div style="font-size: 2rem;">✅</div>
        </div>

        <div class="glass-panel kpi-card">
          <div>
            <div style="font-size: 0.75rem; font-weight: 800; color: #64748b; text-transform: uppercase;">Total Archivos PDF</div>
            <div class="kpi-value" style="color: var(--color-secondary);">{{ monthStats.totalPdfs }}</div>
            <div style="font-size: 0.75rem; color: #64748b;">en el catálogo</div>
          </div>
          <div style="font-size: 2rem;">📄</div>
        </div>

        <div class="glass-panel kpi-card">
          <div>
            <div style="font-size: 0.75rem; font-weight: 800; color: #64748b; text-transform: uppercase;">Días Pendientes</div>
            <div class="kpi-value" style="color: #f59e0b;">{{ monthStats.pendingDays }}</div>
            <div style="font-size: 0.75rem; color: #64748b;">por digitalizar</div>
          </div>
          <div style="font-size: 2rem;">⏳</div>
        </div>

        <div class="glass-panel kpi-card">
          <div>
            <div style="font-size: 0.75rem; font-weight: 800; color: #64748b; text-transform: uppercase;">Peso Almacenado</div>
            <div class="kpi-value" style="color: var(--color-accent);">{{ monthStats.totalMB }} MB</div>
            <div style="font-size: 0.75rem; color: #64748b;">en almacenamiento</div>
          </div>
          <div style="font-size: 2rem;">💾</div>
        </div>
      </div>

      <!-- 5. Calendario Mensual Reactivo con Vue 3 -->
      <div class="calendar-board">
        <div class="calendar-weekdays">
          <div>LUNES</div>
          <div>MARTES</div>
          <div>MIÉRCOLES</div>
          <div>JUEVES</div>
          <div>VIERNES</div>
          <div style="background: rgba(0,0,0,0.04); border-radius: 4px;">SÁBADO</div>
          <div style="background: rgba(0,0,0,0.06); border-radius: 4px;">DOMINGO</div>
        </div>

        <div class="calendar-grid">
          <!-- Días de mes anterior -->
          <div
            v-for="(ld, idx) in calendarLeadingDays"
            :key="`lead-${idx}`"
            class="day-box other-month"
          >
            <div class="day-number">{{ ld.day }}</div>
          </div>

          <!-- Días del mes activo -->
          <div
            v-for="d in calendarDays"
            :key="d.day"
            class="day-box"
            :class="{
              'has-pdf': d.hasPdf,
              'holiday': d.isHoliday,
              'weekend': d.isWeekend,
              'pending': !d.hasPdf && !d.isHoliday && !d.isWeekend
            }"
          >
            <div style="display: flex; justify-content: space-between; align-items: center;">
              <div class="day-number">{{ String(d.day).padStart(2,'0') }}</div>
              <span
                class="badge"
                :class="d.hasPdf ? 'badge-primary' : (d.isHoliday ? 'badge-danger' : (d.isWeekend ? 'badge-dark' : 'badge-warning'))"
              >
                {{ d.hasPdf ? 'PDF' : (d.isHoliday ? 'Festivo' : (d.isWeekend ? 'No lab.' : 'Pendiente')) }}
              </span>
            </div>

            <div>
              <div v-if="d.hasPdf" class="pdf-badge-card" @click="openPdfViewer(d)">
                <span>📄</span>
                <div style="overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
                  {{ d.pdfName }}
                </div>
              </div>

              <div v-else style="text-align: center; margin-top: 8px;">
                <span v-if="d.isHoliday" style="font-size: 0.75rem; color: #ef4444; font-weight: 700;">
                  🎉 {{ d.holidayName }}
                </span>
                <span v-else-if="d.isWeekend" style="font-size: 0.75rem; color: #64748b;">
                  Fin de semana
                </span>
                <button
                  v-else
                  @click="openSingleUpload(d.day)"
                  class="btn btn-outline btn-sm"
                  style="width: 100%; font-size: 0.72rem; padding: 4px 6px;"
                >
                  + Subir PDF
                </button>
              </div>
            </div>

            <!-- Acciones directas -->
            <div
              v-if="d.hasPdf"
              style="display: flex; justify-content: space-between; margin-top: 6px; padding-top: 4px; border-top: 1px solid rgba(0,0,0,0.05);"
            >
              <button
                @click="openPdfViewer(d)"
                class="btn btn-primary btn-sm"
                style="padding: 4px 8px; font-size: 0.72rem;"
              >
                Ver
              </button>
              <a
                :href="'/' + d.pdfPath"
                :download="d.pdfName"
                class="btn btn-secondary btn-sm"
                style="padding: 4px 8px; font-size: 0.72rem;"
              >
                Descargar
              </a>
            </div>
          </div>

          <!-- Días posteriores -->
          <div
            v-for="(td, idx) in calendarTrailingDays"
            :key="`trail-${idx}`"
            class="day-box other-month"
          >
            <div class="day-number">{{ td.day }}</div>
          </div>
        </div>
      </div>
    </main>

    <!-- Modal de Subida Individual -->
    <div class="modal-overlay" :class="{ active: singleModalOpen }">
      <div class="modal-content">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
          <h3 style="color: var(--color-primary);">Subir Archivo PDF del Día</h3>
          <button type="button" @click="singleModalOpen = false" class="btn btn-outline btn-sm">✕</button>
        </div>

        <form @submit.prevent="submitSingleUpload">
          <div class="form-group">
            <label class="form-label" for="upload-day">Día del Mes (1-31)</label>
            <input
              type="number"
              id="upload-day"
              v-model.number="uploadForm.day"
              class="form-control"
              min="1"
              max="31"
              required
            >
          </div>

          <div class="form-group">
            <label class="form-label">Archivo PDF</label>
            <div class="dropzone" @click="$refs.singleFileInput.click()">
              <input
                ref="singleFileInput"
                type="file"
                accept=".pdf"
                style="display: none;"
                @change="handleSingleFileSelected"
                required
              >
              <div style="font-size: 2.5rem; margin-bottom: 8px;">📄</div>
              <div style="font-weight: 700; color: var(--color-primary);">Haz clic para seleccionar el PDF</div>
              <div style="font-size: 0.75rem; color: #64748b;">o arrastra el archivo aquí</div>
              <div v-if="uploadForm.file" style="margin-top: 8px; font-weight: 700; color: #10B981;">
                Archivo: {{ uploadForm.file.name }} ({{ (uploadForm.file.size / (1024*1024)).toFixed(2) }} MB)
              </div>
            </div>
          </div>

          <div style="display: flex; justify-content: flex-end; gap: 10px; margin-top: 20px;">
            <button type="button" @click="singleModalOpen = false" class="btn btn-outline">Cancelar</button>
            <button
              type="submit"
              class="btn btn-primary"
              :disabled="!uploadForm.file || isUploadingSingle"
            >
              <span v-if="isUploadingSingle">Guardando documento...</span>
              <span v-else>Guardar Documento</span>
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Modal de Carga Masiva de Carpeta -->
    <div class="modal-overlay" :class="{ active: batchModalOpen }">
      <div class="modal-content" style="max-width: 600px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
          <h3 style="color: var(--color-secondary);">Carga Masiva de PDFs por Carpeta</h3>
          <button type="button" @click="batchModalOpen = false" class="btn btn-outline btn-sm">✕</button>
        </div>

        <div style="display: flex; gap: 10px; margin-bottom: 16px;">
          <button type="button" @click="$refs.folderBatchInput.click()" class="btn btn-secondary btn-sm" style="flex: 1;">
            📁 Seleccionar Carpeta Completa
          </button>
          <button type="button" @click="$refs.multiBatchInput.click()" class="btn btn-outline btn-sm" style="flex: 1;">
            📄 Seleccionar Varios PDFs
          </button>
        </div>

        <input
          ref="folderBatchInput"
          type="file"
          webkitdirectory
          directory
          multiple
          style="display: none;"
          @change="handleBatchSelected"
        >
        <input
          ref="multiBatchInput"
          type="file"
          accept=".pdf"
          multiple
          style="display: none;"
          @change="handleBatchSelected"
        >

        <div v-if="batchFiles.length > 0" style="margin-top: 12px;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
            <span style="font-weight: 700; font-size: 0.85rem;">{{ batchFiles.length }} PDFs preparados:</span>
            <button type="button" @click="batchFiles = []" class="btn btn-outline btn-sm" style="color: #ef4444; padding: 2px 6px;">Limpiar</button>
          </div>
          <div style="max-height: 180px; overflow-y: auto; border: 1px solid #cbd5e1; border-radius: 8px; padding: 8px;">
            <div v-for="(f, i) in batchFiles" :key="i" style="font-size: 0.8rem; padding: 4px 0; border-bottom: 1px dashed #e2e8f0; display: flex; justify-content: space-between;">
              <span style="overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 80%;">{{ f.fileName }}</span>
              <span style="font-weight: 700; color: var(--color-primary);">Día {{ f.day }}</span>
            </div>
          </div>
        </div>

        <div style="display: flex; justify-content: flex-end; gap: 10px; margin-top: 20px;">
          <button type="button" @click="batchModalOpen = false" class="btn btn-outline">Cancelar</button>
          <button
            type="button"
            @click="submitBatchUpload"
            class="btn btn-secondary"
            :disabled="batchFiles.length === 0 || isUploadingBatch"
          >
            <span v-if="isUploadingBatch">Subiendo lote...</span>
            <span v-else>Subir Lote ({{ batchFiles.length }} Archivos)</span>
          </button>
        </div>
      </div>
    </div>

    <!-- Visor de PDF Pantalla Completa (Un solo Scroll) -->
    <div
      v-if="viewerOpen"
      class="pdf-viewer-overlay"
    >
      <div class="pdf-viewer-container">
        <!-- Topbar del Visor -->
        <div class="pdf-viewer-header">
          <div style="display: flex; align-items: center; gap: 10px; overflow: hidden;">
            <span style="font-size: 1.2rem;">📄</span>
            <div style="overflow: hidden;">
              <div style="font-weight: 800; font-size: 0.95rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">{{ viewerDay?.pdfName }}</div>
              <div style="font-size: 0.75rem; opacity: 0.85;">{{ viewerDay?.date }} · {{ viewerDay?.dayName }} · {{ viewerDay?.pdfSize }} MB</div>
            </div>
          </div>
          <div style="display: flex; gap: 8px; flex-shrink: 0;">
            <a :href="'/' + viewerDay?.pdfPath" :download="viewerDay?.pdfName" class="btn btn-secondary btn-sm" style="display: inline-flex; align-items: center; gap: 6px;">
              <span>⬇️</span> Descargar PDF
            </a>
            <button @click="viewerOpen = false" class="btn btn-danger btn-sm" style="display: inline-flex; align-items: center; gap: 4px;">
              Cerrar Visor ✕
            </button>
          </div>
        </div>

        <!-- Iframe con scroll interno exclusivo -->
        <iframe
          :src="viewerSrc"
          class="pdf-viewer-frame"
          title="Visor PDF ACUASAN"
        ></iframe>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, watch } from 'vue';
import { useRouter } from 'vue-router';
import { getSession, removeSession, showToast, toggleTheme } from '../services/auth.js';

const router = useRouter();

const DEFAULT_YEARS = ['2025', '2026', '2027', '2028', '2029', '2030'];
const MONTHS = [
  { code: '01', name: 'Enero', short: 'ENE' },
  { code: '02', name: 'Febrero', short: 'FEB' },
  { code: '03', name: 'Marzo', short: 'MAR' },
  { code: '04', name: 'Abril', short: 'ABR' },
  { code: '05', name: 'Mayo', short: 'MAY' },
  { code: '06', name: 'Junio', short: 'JUN' },
  { code: '07', name: 'Julio', short: 'JUL' },
  { code: '08', name: 'Agosto', short: 'AGO' },
  { code: '09', name: 'Septiembre', short: 'SEP' },
  { code: '10', name: 'Octubre', short: 'OCT' },
  { code: '11', name: 'Noviembre', short: 'NOV' },
  { code: '12', name: 'Diciembre', short: 'DIC' }
];

function getColombianHolidays(year) {
  const holidays = {};
  const formatDate = (d) => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  const nextMonday = (date) => {
    const d = new Date(date);
    if (d.getDay() !== 1) d.setDate(d.getDate() + (8 - d.getDay()) % 7);
    return d;
  };
  const add = (dateObj, name) => { holidays[formatDate(dateObj)] = name; };
  const getEaster = (y) => {
    const f = Math.floor, G = y % 19, C = f(y / 100);
    const H = (C - f(C / 4) - f((8 * C + 13) / 25) + 19 * G + 15) % 30;
    const I = H - f(H / 28) * (1 - f(29 / (H + 1)) * f((21 - G) / 11));
    const J = (y + f(y / 4) + I + 2 - C + f(C / 4)) % 7;
    const L = I - J, m = 3 + f((L + 40) / 44), d = L + 28 - 31 * f(m / 4);
    return new Date(y, m - 1, d);
  };
  const easter = getEaster(year);
  const addDays = (date, days) => {
    const d = new Date(date);
    d.setDate(d.getDate() + days);
    return d;
  };

  add(new Date(year, 0, 1), 'Año Nuevo');
  add(new Date(year, 4, 1), 'Día del Trabajo');
  add(new Date(year, 6, 20), 'Día de la Independencia');
  add(new Date(year, 7, 7), 'Batalla de Boyacá');
  add(new Date(year, 11, 8), 'Inmaculada Concepción');
  add(new Date(year, 11, 25), 'Navidad');

  add(nextMonday(new Date(year, 0, 6)), 'Reyes Magos');
  add(nextMonday(new Date(year, 2, 19)), 'San José');
  add(nextMonday(new Date(year, 5, 29)), 'San Pedro y San Pablo');
  add(nextMonday(new Date(year, 7, 15)), 'Asunción de la Virgen');
  add(nextMonday(new Date(year, 9, 12)), 'Día de la Raza');
  add(nextMonday(new Date(year, 10, 1)), 'Todos los Santos');
  add(nextMonday(new Date(year, 10, 11)), 'Independencia de Cartagena');

  add(addDays(easter, -3), 'Jueves Santo');
  add(addDays(easter, -2), 'Viernes Santo');
  add(nextMonday(addDays(easter, 43)), 'Ascensión del Señor');
  add(nextMonday(addDays(easter, 64)), 'Corpus Christi');
  add(nextMonday(addDays(easter, 71)), 'Sagrado Corazón');

  return holidays;
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.split(',')[1]);
    reader.onerror = error => reject(error);
    reader.readAsDataURL(file);
  });
}

const currentUser = ref(null);
const selectedYear = ref('2026');
const selectedMonth = ref('01');
const availableYears = ref([...DEFAULT_YEARS]);
const pdfDatabase = ref({});

const singleModalOpen = ref(false);
const isUploadingSingle = ref(false);
const uploadForm = reactive({ day: 1, file: null });

const batchModalOpen = ref(false);
const isUploadingBatch = ref(false);
const batchFiles = ref([]);

const viewerOpen = ref(false);
const viewerDay = ref(null);
const viewerSrc = ref('');

watch(viewerOpen, (isOpen) => {
  if (isOpen) {
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
  } else {
    document.body.style.overflow = '';
    document.documentElement.style.overflow = '';
  }
});

onMounted(() => {
  currentUser.value = getSession();
  if (!currentUser.value) {
    router.push('/login');
    return;
  }
  fetchDocuments();
});

const fetchDocuments = async (showNotification = false) => {
  try {
    const res = await fetch('/api/documents');
    const data = await res.json();
    if (data.success && data.database) {
      pdfDatabase.value = data.database;
      if (showNotification) showToast('Catálogo actualizado');
    }
  } catch (err) {
    console.error(err);
  }
};

const getYearPdfCount = (year) => {
  const yearData = pdfDatabase.value[String(year)];
  if (!yearData) return 0;
  let count = 0;
  Object.values(yearData).forEach(arr => { if (Array.isArray(arr)) count += arr.length; });
  return count;
};

const setYear = (y) => { selectedYear.value = String(y); };
const setMonth = (m) => { selectedMonth.value = m; };

const currentMonthName = computed(() => {
  return MONTHS.find(m => m.code === selectedMonth.value)?.name || '';
});

const monthsList = computed(() => {
  const yearData = pdfDatabase.value[selectedYear.value] || {};
  return MONTHS.map(m => {
    const list = yearData[m.code] || [];
    return { ...m, count: list.length };
  });
});

const calendarDays = computed(() => {
  const yearNum = parseInt(selectedYear.value, 10);
  const monthNum = parseInt(selectedMonth.value, 10);
  const pdfsForMonth = (pdfDatabase.value[selectedYear.value]?.[selectedMonth.value]) || [];
  const pdfMap = {};
  pdfsForMonth.forEach(p => { pdfMap[p.day] = p; });

  const holidaysMap = getColombianHolidays(yearNum);
  const daysInMonth = new Date(yearNum, monthNum, 0).getDate();
  const dayNames = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
  const days = [];

  for (let d = 1; d <= daysInMonth; d++) {
    const dateObj = new Date(yearNum, monthNum - 1, d);
    const dow = dateObj.getDay();
    const pdfData = pdfMap[d];
    const dateKey = `${selectedYear.value}-${selectedMonth.value}-${String(d).padStart(2,'0')}`;
    const holidayName = holidaysMap[dateKey];

    days.push({
      day: d,
      date: `${String(d).padStart(2,'0')}/${selectedMonth.value}/${selectedYear.value}`,
      dayName: dayNames[dow],
      isWeekend: dow === 0 || dow === 6,
      isHoliday: !!holidayName,
      holidayName,
      hasPdf: !!pdfData,
      pdfName: pdfData?.pdfFile,
      pdfPath: pdfData ? `archivos/${selectedYear.value}/${selectedMonth.value}/${pdfData.pdfFile}` : null,
      pdfSize: pdfData ? pdfData.pdfSizeMB.toFixed(2) : null
    });
  }
  return days;
});

const calendarLeadingDays = computed(() => {
  const yearNum = parseInt(selectedYear.value, 10);
  const monthNum = parseInt(selectedMonth.value, 10);
  const firstDayObj = new Date(yearNum, monthNum - 1, 1);
  const startDayOffset = (firstDayObj.getDay() + 6) % 7;
  const prevMonthDays = new Date(yearNum, monthNum - 1, 0).getDate();
  const list = [];
  for (let i = startDayOffset - 1; i >= 0; i--) {
    list.push({ day: prevMonthDays - i });
  }
  return list;
});

const calendarTrailingDays = computed(() => {
  const yearNum = parseInt(selectedYear.value, 10);
  const monthNum = parseInt(selectedMonth.value, 10);
  const firstDayObj = new Date(yearNum, monthNum - 1, 1);
  const startDayOffset = (firstDayObj.getDay() + 6) % 7;
  const daysInMonth = new Date(yearNum, monthNum - 0).getDate();
  const totalSlots = startDayOffset + daysInMonth;
  const trailingCount = (7 - (totalSlots % 7)) % 7;
  const list = [];
  for (let i = 1; i <= trailingCount; i++) list.push({ day: i });
  return list;
});

const monthStats = computed(() => {
  const days = calendarDays.value;
  const totalDays = days.length;
  const completedDays = days.filter(d => d.hasPdf).length;
  const pendingDays = days.filter(d => !d.hasPdf && !d.isWeekend && !d.isHoliday).length;
  const totalMB = days.filter(d => d.hasPdf).reduce((acc, d) => acc + parseFloat(d.pdfSize || 0), 0).toFixed(1);
  const completionPct = totalDays > 0 ? completedDays / totalDays : 0;
  return { totalDays, completedDays, pendingDays, totalPdfs: completedDays, totalMB, completionPct };
});

const openSingleUpload = (day = 1) => {
  uploadForm.day = day;
  uploadForm.file = null;
  singleModalOpen.value = true;
};

const handleSingleFileSelected = (e) => {
  if (e.target.files && e.target.files[0]) {
    uploadForm.file = e.target.files[0];
  }
};

const submitSingleUpload = async () => {
  if (!uploadForm.file) return;
  isUploadingSingle.value = true;
  try {
    const base64Data = await fileToBase64(uploadForm.file);
    const res = await fetch('/api/upload', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        year: selectedYear.value,
        month: selectedMonth.value,
        day: uploadForm.day,
        fileName: uploadForm.file.name,
        base64Data
      })
    });
    const data = await res.json();
    if (data.success) {
      showToast(`PDF guardado con éxito para el día ${uploadForm.day}`);
      singleModalOpen.value = false;
      fetchDocuments();
    } else {
      showToast(data.error || 'Error al guardar PDF', 'error');
    }
  } catch (err) {
    showToast('Error en la subida', 'error');
  } finally {
    isUploadingSingle.value = false;
  }
};

const openBatchUploadModal = () => {
  batchFiles.value = [];
  batchModalOpen.value = true;
};

const handleBatchSelected = (e) => {
  batchFiles.value = Array.from(e.target.files)
    .filter(f => f.name.toLowerCase().endsWith('.pdf'))
    .map(f => ({
      fileObj: f,
      fileName: f.name,
      day: parseInt(f.name.match(/^(\d{1,2})/)?.[1]) || 1
    }));
};

const submitBatchUpload = async () => {
  if (batchFiles.value.length === 0) return;
  isUploadingBatch.value = true;
  try {
    const prepared = [];
    for (const item of batchFiles.value) {
      prepared.push({
        fileName: item.fileName,
        day: item.day,
        base64Data: await fileToBase64(item.fileObj)
      });
    }

    const res = await fetch('/api/upload-batch', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        year: selectedYear.value,
        month: selectedMonth.value,
        files: prepared
      })
    });

    const data = await res.json();
    if (data.success) {
      showToast(`${data.savedCount} archivos guardados con éxito`);
      batchModalOpen.value = false;
      fetchDocuments();
    } else {
      showToast(data.error || 'Error al procesar lote', 'error');
    }
  } catch (err) {
    showToast('Error procesando lote', 'error');
  } finally {
    isUploadingBatch.value = false;
  }
};

const openPdfViewer = (dayItem) => {
  viewerDay.value = dayItem;
  viewerSrc.value = '/' + dayItem.pdfPath;
  viewerOpen.value = true;
};

const handleLogout = () => {
  removeSession();
  showToast('Sesión cerrada');
  router.push('/login');
};

const handleToggleTheme = () => {
  toggleTheme();
};
</script>
