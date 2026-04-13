const express = require('express');
const router = express.Router();
const auth = require('../middlewares/auth');

// GET team members with performance metrics
router.get('/', auth, async (req, res) => {
  try {
    res.json({ success: true, data: mockTeam, count: mockTeam.length });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// GET individual performance report
router.get('/:id/performance', auth, async (req, res) => {
  try {
    const member = mockTeam.find(m => m._id === req.params.id);
    if (!member) return res.status(404).json({ success: false, message: 'Team member not found.' });
    res.json({ success: true, data: { ...member, monthlyPerformance: Array.from({length:12},(_,i)=>({ month:['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][i], tasksCompleted: 10+Math.round(Math.random()*15), hoursLogged: 80+Math.round(Math.random()*40), efficiency: 70+Math.round(Math.random()*25) })) } });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// POST create team member
router.post('/', auth, async (req, res) => {
  try {
    const member = { ...req.body, _id: Date.now().toString(), farm: req.user.farm, createdAt: new Date(), status:'active' };
    res.status(201).json({ success: true, data: member });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
});

// PATCH update performance score
router.patch('/:id/performance', auth, async (req, res) => {
  try {
    res.json({ success: true, message: 'Performance updated.', updatedAt: new Date() });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
});

const mockTeam = [
  { _id:'t1', name:'James Mason', role:'Farm Manager', department:'Operations', status:'active', tasksThisMonth:18, hoursLogged:142, efficiency:94, fields:['FX','FZ'], phone:'+234 803 001 2345' },
  { _id:'t2', name:'Sarah Johnson', role:'Agronomist', department:'Field Science', status:'active', tasksThisMonth:12, hoursLogged:128, efficiency:91, fields:['FM','FK'], phone:'+234 803 001 2346' },
  { _id:'t3', name:'Emeka Eze', role:'Field Worker', department:'Operations', status:'active', tasksThisMonth:22, hoursLogged:160, efficiency:88, fields:['FX','FM'], phone:'+234 803 001 2347' },
  { _id:'t4', name:'Aisha Bello', role:'Irrigation Specialist', department:'Water Management', status:'active', tasksThisMonth:9, hoursLogged:96, efficiency:86, fields:['FZ','FA'], phone:'+234 803 001 2348' },
  { _id:'t5', name:'Chidi Okeke', role:'Equipment Operator', department:'Machinery', status:'active', tasksThisMonth:14, hoursLogged:150, efficiency:82, fields:['FK','FE'], phone:'+234 803 001 2349' },
];

module.exports = router;
