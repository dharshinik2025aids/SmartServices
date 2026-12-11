const Service = require('../models/Service');
const { getCachedServices, cacheServices, invalidateServicesCache } = require('../services/cacheService');

async function listServices(req, res, next) {
  try {
    const cached = await getCachedServices();
    if (cached) return res.json(cached);
    const services = await Service.find().sort({ name: 1 }).lean();
    await cacheServices(services);
    res.json(services);
  } catch (err) { next(err); }
}
async function createService(req, res, next) {
  try {
    const service = await Service.create(req.body);
    await invalidateServicesCache();
    res.status(201).json(service);
  } catch (err) { next(err); }
}
async function updateService(req, res, next) {
  try {
    const service = await Service.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!service) return res.status(404).json({ message: 'Service not found' });
    await invalidateServicesCache();
    res.json(service);
  } catch (err) { next(err); }
}
async function deleteService(req, res, next) {
  try {
    const service = await Service.findByIdAndDelete(req.params.id);
    if (!service) return res.status(404).json({ message: 'Service not found' });
    await invalidateServicesCache();
    res.json({ message: 'Service deleted' });
  } catch (err) { next(err); }
}
module.exports = { listServices, createService, updateService, deleteService };
