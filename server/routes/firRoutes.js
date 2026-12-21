const express = require('express');
const router = express.Router();
const {
  createFIR,
  getAllFIRs,
  getFIRById,
  updateFIR,
  deleteFIR,
  requestUpdate,
  getMyRequests
} = require('../controllers/firController');
const { generateFIRPdf } = require('../controllers/pdfController');
const { protect, blockDemo } = require('../middleware/auth');

// All routes are protected
router.use(protect);

// Mutating routes are blocked for read-only demo accounts
router.post('/create', blockDemo, createFIR);
router.get('/all', getAllFIRs);
router.get('/my-requests', getMyRequests);
router.post('/request-update/:id', blockDemo, requestUpdate);
router.get('/generate-pdf/:id', generateFIRPdf);
router.get('/:id', getFIRById);
router.put('/update/:id', blockDemo, updateFIR);
router.delete('/:id', blockDemo, deleteFIR);

module.exports = router;
