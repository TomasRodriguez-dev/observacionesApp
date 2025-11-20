<h1 align="center">HSE Local-First</h1>
<p align="center">
  <strong>Aplicación móvil para registro de observaciones con arquitectura Local-First, sincronización incremental y operación 100% offline.</strong>
</p>

<br/>

<h2>📌 Descripción General</h2>
<p>
HSE Local-First es una aplicación mobile desarrollada con <strong>Expo + React Native</strong> que permite registrar observaciones de campo incluso sin conexión, utilizando una arquitectura <strong>offline-first</strong>.  
Los datos se almacenan localmente en <strong>SQLite</strong> y se sincronizan con un servidor simulado en memoria mediante un patrón <strong>Outbox</strong>.
</p>

<br/>

<h2>🚀 Instalación</h2>

<pre>
git clone https://github.com/TomasRodriguez-dev/observacionesApp.git
cd hse-local-first
npm install
npx expo start
</pre>

<p><strong>Ejecutar en dispositivo real:</strong></p>
<ul>
  <li>Escanear el QR generado por Metro</li>
  <li>O instalar la build generada con EAS:</li>
</ul>

<p>
👉 <a href="https://expo.dev/accounts/tomrod30/projects/hse-local-first/builds/2a4ddefc-97b8-4b6e-815b-05945b02dee7">Descargar APK / Build EAS</a>
</p>

<br/>

<h2>▶️ Ejecución</h2>
<pre>
npx expo start
</pre>
<p>Compatible con Expo Go o build nativa mediante EAS.</p>

<br/>

<h2>🧱 Tecnologías Utilizadas</h2>

<table>
  <tr><td><strong>Expo + React Native</strong></td><td>Interfaz y funcionalidades móviles</td></tr>
  <tr><td><strong>SQLite (expo-sqlite)</strong></td><td>Persistencia local</td></tr>
  <tr><td><strong>SecureStore</strong></td><td>deviceId + metadatos de sincronización</td></tr>
  <tr><td><strong>Outbox Pattern</strong></td><td>Sincronización incremental</td></tr>
  <tr><td><strong>expo-image-picker</strong></td><td>Carga de imágenes</td></tr>
  <tr><td><strong>expo-location</strong></td><td>Obtención de coordenadas GPS</td></tr>
</table>

<br/>

<h2>📦 Persistencia Offline</h2>

<ul>
  <li><strong>SQLite</strong> almacena todas las observaciones.</li>
  <li><strong>SecureStore</strong> conserva de forma segura:
    <ul>
      <li>Device ID</li>
      <li>Última fecha de sincronización</li>
    </ul>
  </li>
  <li><strong>Outbox</strong> registra operaciones pendientes para sincronizar:
    <ul>
      <li>Insert</li>
      <li>Update</li>
      <li>Soft Delete</li>
    </ul>
  </li>
  <li>El servidor simulado aplica resolución de conflictos mediante <strong>LWW (Last Write Wins)</strong>.</li>
</ul>

<br/>

<h2>🔄 Flujo de Sincronización</h2>

<ol>
  <li><strong>PUSH:</strong> Se envían al servidor las operaciones pendientes del Outbox.</li>
  <li><strong>PULL:</strong> Se recuperan los cambios remotos posteriores a la última sincronización.</li>
  <li><strong>Integración Local:</strong> Se escriben cambios con <strong>localOnly=true</strong> para evitar enviar de vuelta al outbox.</li>
</ol>

<br/>

<h2>🧪 Guía de Testing Offline-First</h2>

<h3>1️⃣ Crear observaciones sin conexión</h3>
<ul>
  <li>Habilitar modo avión</li>
  <li>Crear una observación (foto opcional)</li>
  <li>Verificar en Ajustes → <strong>Outbox pendiente</strong></li>
</ul>

<h3>2️⃣ Sincronizar al volver la conexión</h3>
<ul>
  <li>Desactivar modo avión</li>
  <li>Abrir Ajustes → <strong>Sincronizar Ahora</strong></li>
  <li>El outbox debe quedar en <strong>0</strong></li>
  <li>Caso contrario si no se tiene conexión no se podra sincronizar</li>
</ul>

<h3>3️⃣ Editar offline</h3>
<ul>
  <li>Modo avión ON</li>
  <li>Editar una observación</li>
  <li>Aumenta el contador del Outbox</li>
</ul>

<h3>4️⃣ Eliminar offline</h3>
<ul>
  <li>Eliminar en modo avión</li>
  <li>Se agrega operación <strong>delete</strong> al Outbox</li>
</ul>

<br/>

<h2>👤 Autores / Materia</h2>
<p>
<strong>Tomas Rodriguez</strong> - <strong>Valentino Valdebenito</strong> / Materia Desarrollo Movil 3ro ITS CIPOLLETTI<br/>
</p>
