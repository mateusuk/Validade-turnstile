// server.js - Backend para validação do Cloudflare Turnstile
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const fetch = require('node-fetch');

const app = express();
const PORT = process.env.PORT || 3002;

// ============================================================================
// MIDDLEWARE
// ============================================================================

app.use(cors({
  origin: process.env.ALLOWED_ORIGINS ? process.env.ALLOWED_ORIGINS.split(',') : '*',
  credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// ============================================================================
// CLOUDFLARE TURNSTILE VALIDATION
// ============================================================================

/**
 * Valida o token do Turnstile com a API do Cloudflare
 */
async function validateTurnstileToken(token, remoteip = null) {
  const SECRET_KEY = process.env.CLOUDFLARE_TURNSTILE_SECRET_KEY;

  if (!SECRET_KEY) {
    console.error('❌ CLOUDFLARE_TURNSTILE_SECRET_KEY não configurada!');
    return {
      success: false,
      error: 'Server configuration error'
    };
  }

  try {
    // Preparar dados para envio
    const formData = new URLSearchParams();
    formData.append('secret', SECRET_KEY);
    formData.append('response', token);
    
    if (remoteip) {
      formData.append('remoteip', remoteip);
    }

    console.log('🔍 Validando token com Cloudflare...');
    
    // Chamar API do Cloudflare
    const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: formData.toString()
    });

    const result = await response.json();

    // Log detalhado para debug
    console.log('═══════════════════════════════════════');
    console.log('📊 CLOUDFLARE RESPONSE:');
    console.log('Success:', result.success);
    console.log('Error codes:', result['error-codes']);
    console.log('Challenge timestamp:', result.challenge_ts);
    console.log('Hostname:', result.hostname);
    console.log('Action:', result.action);
    console.log('Full response:', JSON.stringify(result, null, 2));
    console.log('═══════════════════════════════════════');

    return result;
  } catch (error) {
    console.error('❌ Erro ao validar Turnstile:', error);
    return {
      success: false,
      error: 'Internal server error',
      details: error.message
    };
  }
}

// ============================================================================
// ROUTES
// ============================================================================

/**
 * Health check
 */
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

/**
 * POST /validate-login
 * Valida o token do Turnstile para o login
 */
app.post('/validate-login', async (req, res) => {
  try {
    const { turnstileToken } = req.body;

    // Validar se o token foi enviado
    if (!turnstileToken) {
      console.warn('⚠️ Token não fornecido');
      return res.status(400).json({
        success: false,
        error: 'Turnstile token is required'
      });
    }

    // Pegar IP do usuário
    const remoteip = req.headers['x-forwarded-for'] || 
                     req.headers['x-real-ip'] || 
                     req.connection.remoteAddress || 
                     req.ip;

    console.log('📍 Remote IP:', remoteip);

    // Validar com Cloudflare
    const validation = await validateTurnstileToken(turnstileToken, remoteip);

    if (validation.success) {
      console.log('✅ Validação bem-sucedida!');
      return res.status(200).json({
        success: true,
        message: 'Turnstile verification successful',
        hostname: validation.hostname,
        challenge_ts: validation.challenge_ts
      });
    } else {
      console.warn('❌ Validação falhou:', validation['error-codes']);
      return res.status(400).json({
        success: false,
        error: 'Turnstile verification failed',
        details: validation['error-codes']
      });
    }
  } catch (error) {
    console.error('❌ Erro no endpoint /validate-login:', error);
    return res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

/**
 * POST /validate-demo
 * Valida o token do Turnstile para o formulário de demo
 */
app.post('/validate-demo', async (req, res) => {
  try {
    const { turnstileToken } = req.body;

    if (!turnstileToken) {
      return res.status(400).json({
        success: false,
        error: 'Turnstile token is required'
      });
    }

    const remoteip = req.headers['x-forwarded-for'] || 
                     req.headers['x-real-ip'] || 
                     req.connection.remoteAddress || 
                     req.ip;

    const validation = await validateTurnstileToken(turnstileToken, remoteip);

    if (validation.success) {
      console.log('✅ Demo validation successful!');
      return res.status(200).json({
        success: true,
        message: 'Turnstile verification successful'
      });
    } else {
      console.warn('❌ Demo validation failed:', validation['error-codes']);
      return res.status(400).json({
        success: false,
        error: 'Turnstile verification failed',
        details: validation['error-codes']
      });
    }
  } catch (error) {
    console.error('❌ Erro no endpoint /validate-demo:', error);
    return res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

// ============================================================================
// ERROR HANDLING
// ============================================================================

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: 'Not found',
    path: req.path
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('❌ Erro global:', err);
  res.status(500).json({
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// ============================================================================
// START SERVER
// ============================================================================

app.listen(PORT, () => {
  console.log('');
  console.log('🚀 ═══════════════════════════════════════════════════');
  console.log('🚀 Backend Turnstile Validation Server');
  console.log('🚀 ═══════════════════════════════════════════════════');
  console.log(`🌍 Server running on port ${PORT}`);
  console.log(`📍 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🔑 Secret Key configured: ${process.env.CLOUDFLARE_TURNSTILE_SECRET_KEY ? '✅ Yes' : '❌ No'}`);
  console.log(`🌐 CORS Origins: ${process.env.ALLOWED_ORIGINS || 'All origins (*)'}`);
  console.log('');
  console.log('📡 Available endpoints:');
  console.log(`   GET  http://localhost:${PORT}/health`);
  console.log(`   POST http://localhost:${PORT}/validate-login`);
  console.log(`   POST http://localhost:${PORT}/validate-demo`);
  console.log('🚀 ═══════════════════════════════════════════════════');
  console.log('');
});

