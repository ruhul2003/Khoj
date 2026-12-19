const express = require('express');
const router = express.Router();
const Offer = require('../models/Offer');
const Product = require('../models/Product');
const { getIsConnected } = require('../config/db');
const { offers, products } = require('../store');

// POST /api/offers - Make price offer
router.post('/', async (req, res) => {
  try {
    const { productId, buyerId, buyerName, offeredPrice, message } = req.body;
    const numericOffer = Number(offeredPrice);

    if (!productId || !Number.isFinite(numericOffer) || numericOffer <= 0) {
      return res.status(400).json({ error: 'Valid product ID and positive offered price are required.' });
    }

    let targetProduct;
    if (getIsConnected()) {
      targetProduct = await Product.findById(productId);
    } else {
      targetProduct = products.find(p => p._id === productId);
    }

    if (!targetProduct) {
      return res.status(404).json({ error: 'Product not found.' });
    }

    const offerData = {
      productId: targetProduct._id || targetProduct.id,
      productTitle: targetProduct.title,
      productPrice: targetProduct.price,
      productImage: targetProduct.images[0] || '',
      buyerId: buyerId || 'user_demo_2',
      buyerName: buyerName || 'Sabbir Hossain',
      sellerId: targetProduct.sellerId,
      offeredPrice: numericOffer,
      message: message || '',
      status: 'Pending',
      createdAt: new Date().toISOString()
    };

    if (getIsConnected()) {
      const createdOffer = await Offer.create(offerData);
      return res.status(201).json(createdOffer);
    } else {
      const createdOffer = {
        _id: 'off_' + Date.now(),
        ...offerData
      };
      offers.unshift(createdOffer);
      return res.status(201).json(createdOffer);
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/offers
router.get('/', async (req, res) => {
  try {
    const { userId, role, productId } = req.query;

    if (getIsConnected()) {
      let query = {};
      if (productId) query.productId = productId;
      if (role === 'seller' && userId) query.sellerId = userId;
      if (role === 'buyer' && userId) query.buyerId = userId;

      const dbOffers = await Offer.find(query).sort({ createdAt: -1 });
      return res.json(dbOffers);
    } else {
      let result = [...offers];
      if (productId) result = result.filter(o => o.productId === productId);
      if (role === 'seller' && userId) result = result.filter(o => o.sellerId === userId);
      if (role === 'buyer' && userId) result = result.filter(o => o.buyerId === userId);
      return res.json(result);
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/offers/:id/status - Accept, Reject, or Counter offer
router.put('/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status, counterPrice, counterNote } = req.body; // 'Accepted', 'Rejected', 'Countered'

    const updateFields = { status };
    if (counterPrice !== undefined && counterPrice !== null) {
      updateFields.counterPrice = Number(counterPrice);
    }
    if (counterNote !== undefined && counterNote !== null) {
      updateFields.counterNote = counterNote;
    }

    if (getIsConnected()) {
      const updated = await Offer.findByIdAndUpdate(id, updateFields, { new: true });
      if (!updated) return res.status(404).json({ error: 'Offer not found' });
      return res.json(updated);
    } else {
      const targetOffer = offers.find(o => o._id === id);
      if (!targetOffer) return res.status(404).json({ error: 'Offer not found' });
      targetOffer.status = status;
      if (counterPrice !== undefined && counterPrice !== null) {
        targetOffer.counterPrice = Number(counterPrice);
      }
      if (counterNote !== undefined && counterNote !== null) {
        targetOffer.counterNote = counterNote;
      }
      return res.json(targetOffer);
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
