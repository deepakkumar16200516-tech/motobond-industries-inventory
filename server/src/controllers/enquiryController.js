const Enquiry = require('../models/Enquiry');

exports.createEnquiry = async (req, res, next) => {
  try {
    const enquiry = await Enquiry.create(req.body);
    res.status(201).json({
      message: 'Thank you for contacting Motobond Industries. Our engineering sales team will respond within 24 hours.',
      enquiry,
    });
  } catch (err) {
    next(err);
  }
};

exports.listEnquiries = async (req, res, next) => {
  try {
    const items = await Enquiry.find().sort({ createdAt: -1 }).limit(50).lean();
    res.json({ items });
  } catch (err) {
    next(err);
  }
};
