# 🌊 ACUASAN E.S.P. · Portal de Archivo Digital

Sistema Web Fullstack SPA de Archivo Digital y Control Documental para la Empresa de Acueducto, Alcantarillado y Aseo de San Gil (**ACUASAN E.S.P.**) en convenio con el **SENA**.

---

## 🚀 Tecnologías Principales

- **Frontend:** Vue 3 (Single File Components - `.vue`), Vite, Vue Router 4, CSS3 Glassmorphism y diseño responsivo.
- **Backend:** Node.js, Express.js (Arquitectura MVC).
- **Base de Datos:** MongoDB Atlas con sincronización local de respaldo.
- **Seguridad:** Autenticación por correo/usuario, roles y permisos (Administrador, Secretaría, Funcionario), restablecimiento directo de claves.

---

## 📂 Estructura del Proyecto

```
acuasan.sena/
├── backend/                  # Servidor API REST con Express & MongoDB
│   ├── src/
│   │   ├── config/           # Conexión a MongoDB Atlas y sync local
│   │   ├── controllers/      # Controladores de usuarios y documentos
│   │   ├── models/           # Modelos de datos
│   │   ├── routes/           # Rutas del API
│   │   ├── services/         # Lógica de negocio
│   │   └── server.js         # Entrada principal del servidor backend
│   ├── package.json
│   └── .env
│
├── frontend/                 # Aplicación Vue 3 SPA con Vite
│   ├── src/
│   │   ├── views/            # Vistas (.vue): Login, Registro, Dashboard, Usuarios, ResetPassword
│   │   ├── router/           # Enrutador Vue Router con guardias de navegación
│   │   ├── services/         # Servicios de autenticación y API
│   │   ├── App.vue           # Componente raíz
│   │   └── main.js           # Inicialización de Vue 3
│   ├── css/                  # Estilos institucionales y diseño de UI
│   ├── vite.config.js        # Configuración de Vite y proxy API
│   └── package.json
│
└── README.md
```

---

## 🛠️ Instalación y Ejecución

### 1. Iniciar el Backend
```bash
cd backend
npm install
npm run dev
```
*El backend se ejecutará en: `http://localhost:4000`*

### 2. Iniciar el Frontend
```bash
cd frontend
npm install
npm run dev
```
*La aplicación estará disponible en: `http://localhost:5173`*

---

## 🏢 Créditos
- **ACUASAN E.S.P.** · San Gil, Santander
- **Convenio SENA**
