const express = require('express');
const cors = require('cors');
const axios = require('axios');

const app = express();
const PORT = 5000;
// URL FastAPI Python Anda (Pastikan port 8000 sesuai terminal AI Service)
const AI_SERVICE_URL = 'http://localhost:8000'; 

// Middleware
app.use(cors()); // Mengizinkan React (biasanya port 3000) mengakses server ini
app.use(express.json()); // Parsing body request menjadi JSON

// --- ROUTES ---

// 1. Proxy untuk Prediksi Manual Kebakaran
// React mengirim data ke sini -> Server ini kirim ke FastAPI
app.post('/api/predict/fire', async (req, res) => {
  try {
    // Menyiapkan payload sesuai format yang diminta main.py (Snake Case)
    const payload = {
      air_temperature: parseFloat(req.body.air_temperature),
      relative_humidity: parseFloat(req.body.relative_humidity),
      rain_fall: parseFloat(req.body.rain_fall),
      wind_speed: parseFloat(req.body.wind_speed),
      soil_surface_moisture: parseFloat(req.body.soil_surface_moisture)
    };

    console.log("📤 Mengirim data manual ke AI Service:", payload);

    // Kirim request ke FastAPI
    const response = await axios.post(`${AI_SERVICE_URL}/predict/fire`, payload);
    
    // Kembalikan jawaban dari AI ke React
    res.json(response.data);

  } catch (error) {
    console.error("❌ Error AI Service:", error.response?.data || error.message);
    
    // Handle error jika FastAPI mati atau data salah
    res.status(500).json({ 
      error: 'Gagal memproses prediksi', 
      details: error.response?.data?.detail || error.message 
    });
  }
});

// 2. Proxy untuk Realtime Monitoring Kebakaran (IoT Google Sheets)
// Endpoint FastAPI: GET /predict/realtime/{location}
app.get('/api/monitor/fire/:location', async (req, res) => {
  try {
    const { location } = req.params;
    // console.log(`🔄 Fetching Fire Data for: ${location}`);
    
    const response = await axios.get(`${AI_SERVICE_URL}/predict/realtime/${location}`);
    res.json(response.data);
  } catch (error) {
    // console.error(`❌ Error Fire Monitor (${req.params.location}):`, error.message);
    res.status(500).json({ error: 'Gagal mengambil data realtime kebakaran' });
  }
});

// 3. Proxy untuk Realtime Monitoring Kualitas Udara
// Endpoint FastAPI: GET /predict/air_quality/realtime/{location}
app.get('/api/monitor/air/:location', async (req, res) => {
  try {
    const { location } = req.params;
    // console.log(`🔄 Fetching Air Data for: ${location}`);

    const response = await axios.get(`${AI_SERVICE_URL}/predict/air_quality/realtime/${location}`);
    res.json(response.data);
  } catch (error) {
    // console.error(`❌ Error Air Monitor (${req.params.location}):`, error.message);
    res.status(500).json({ error: 'Gagal mengambil data kualitas udara' });
  }
});

// Jalankan Server
app.listen(PORT, () => {
  console.log(`✅ Express Server berjalan di http://localhost:${PORT}`);
  console.log(`🔗 Terhubung ke FastAPI di ${AI_SERVICE_URL}`);
});