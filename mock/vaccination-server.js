/* eslint-disable @typescript-eslint/no-require-imports */
const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = 3000;

const MOCK_AUTH_TOKEN = 'mock-token'; // Mock token for authorization

// Enable CORS and JSON parsing
app.use(cors());
app.use(express.json());

// Parse MOCK data files
const dataDir = path.join(__dirname, 'vaccination-data');
const doses = JSON.parse(fs.readFileSync(path.join(dataDir, 'doses.json'), 'utf8'));
const vaccinations = JSON.parse(fs.readFileSync(path.join(dataDir, 'vaccinations.json'), 'utf8'));

// Middleware to check authorization - PROXY can be used to mock the authorization header
const checkAuth = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  if (authHeader !== MOCK_AUTH_TOKEN) {
    return res.status(401).json({ error: 'Unauthorized - Invalid token' });
  }
  next();
};

// GET endpoint for vaccination doses
app.get('/doses', checkAuth, (req, res) => {
  try {
    res.json(doses);
  } catch (error) {
    console.error('Error reading vaccination_dose.json:', error);
    res.status(500).json({ error: 'Failed to read vaccination doses' });
  }
});

// GET endpoint for vaccination doses by ID
app.get('/doses/:id', checkAuth, (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const dose = doses.find((d) => d.id === id);

    if (!dose) {
      return res.status(404).json({ error: `Dose with ID ${id} not found` });
    }

    res.json(dose);
  } catch (error) {
    console.error(`Error reading dose with ID ${req.params.id}:`, error);
    res.status(500).json({ error: 'Failed to read vaccination dose' });
  }
});

// GET endpoint for vaccinations with custom header handling
app.get('/vaccinations', checkAuth, (req, res) => {
  try {
    res.json(vaccinations);
  } catch (error) {
    console.error('Error reading vaccination_vaccinations.json:', error);
    res.status(500).json({ error: 'Failed to read vaccinations' });
  }
});

// GET endpoint for vaccinations by ID
app.get('/vaccinations/:id', checkAuth, (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const vaccination = vaccinations.find((v) => v.id === id);

    if (!vaccination) {
      return res.status(404).json({ error: `Vaccination with ID ${id} not found` });
    }

    res.json(vaccination);
  } catch (error) {
    console.error(`Error reading vaccination with ID ${req.params.id}:`, error);
    res.status(500).json({ error: 'Failed to read vaccination' });
  }
});

// Start the server
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
  console.info(`Vaccination doses available at: http://localhost:${PORT}/doses`);
  console.info(`Vaccination dose by ID available at: http://localhost:${PORT}/doses/1`);
  console.info(`Vaccinations available at: http://localhost:${PORT}/vaccinations`);
  console.info(`Vaccination by ID available at: http://localhost:${PORT}/vaccinations/1`);
});
