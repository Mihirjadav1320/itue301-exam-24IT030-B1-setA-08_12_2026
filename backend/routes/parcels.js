const express = require('express');
const Parcel = require('../models/Parcel');
const Hub = require('../models/Hub');
const Customer = require('../models/Customer');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateParcel = require('../middleware/validateParcel');
const { calculateCharge } = require('../utils/charge');
const parcelEvents = require('../events/parcelEvents');

const router = express.Router();

const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];
const makeTrackingId = () => `SP${Date.now()}${Math.floor(100 + Math.random() * 900)}`;

router.post('/', authGuard, authorize('customer'), validateParcel, async (req, res, next) => {
  try {
    const { originHubId, destinationCity, weightKg, serviceType = 'standard' } = req.body;
    const weight = Number(weightKg);

    const hub = await Hub.findById(originHubId);
    if (!hub || !hub.isOperational) {
      return res.status(400).json({ success: false, message: 'Origin hub does not exist or is not operational' });
    }

    const parcel = await Parcel.create({
      trackingId: makeTrackingId(),
      customerId: req.user.id,
      originHubId,
      destinationCity,
      weightKg: weight,
      serviceType,
      charge: calculateCharge(weight, serviceType),
    });

    const customer = await Customer.findById(req.user.id);
    parcelEvents.emit('parcel-booked', {
      trackingId: parcel.trackingId,
      destinationCity: parcel.destinationCity,
      email: customer ? customer.email : 'unknown',
    });

    res.status(201).json({ success: true, data: parcel });
  } catch (err) {
    next(err);
  }
});

router.get('/my', authGuard, authorize('customer'), async (req, res, next) => {
  try {
    const parcels = await Parcel.find({ customerId: req.user.id })
      .sort({ createdAt: -1 })
      .populate('originHubId', 'name city');
    res.status(200).json({ success: true, data: parcels });
  } catch (err) {
    next(err);
  }
});

router.patch('/:id/cancel', authGuard, authorize('customer'), async (req, res, next) => {
  try {
    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) return res.status(404).json({ success: false, message: 'Parcel not found' });
    if (parcel.customerId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'You can only cancel your own parcels' });
    }
    if (parcel.status !== 'booked') {
      return res.status(400).json({ success: false, message: 'Only parcels with status "booked" can be cancelled' });
    }
    parcel.status = 'cancelled';
    await parcel.save();
    await parcel.populate('originHubId', 'name city');
    res.status(200).json({ success: true, data: parcel });
  } catch (err) {
    next(err);
  }
});

router.patch('/:id/status', authGuard, authorize('agent'), async (req, res, next) => {
  try {
    const { status } = req.body || {};
    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) return res.status(404).json({ success: false, message: 'Parcel not found' });

    const cur = FLOW.indexOf(parcel.status);
    const nxt = FLOW.indexOf(status);
    if (cur === -1) {
      return res.status(400).json({ success: false, message: `Cannot update a ${parcel.status} parcel` });
    }
    if (nxt !== cur + 1) {
      return res.status(400).json({
        success: false,
        message: `Invalid transition. Next allowed status: "${FLOW[cur + 1] || 'none'}"`,
      });
    }
    parcel.status = status;
    await parcel.save();
    res.status(200).json({ success: true, data: parcel });
  } catch (err) {
    next(err);
  }
});

module.exports = router;