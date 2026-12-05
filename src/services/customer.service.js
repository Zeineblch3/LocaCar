import { CustomerRepository } from '../repositories/customer.repository.js';

export const CustomerService = {
  async getAllCustomers() {
    return await CustomerRepository.findAll();
  },
  async getCustomerById(id, user) {
    const customer = await CustomerRepository.findById(id);
    if (!customer) {
      const err = new Error('Client introuvable');
      err.status = 404;
      throw err;
    }
    if (user.role === 'CLIENT' && customer.userId !== user.id) {
      const err = new Error('Accès refusé à ce profil');
      err.status = 403;
      throw err;
    }
    return customer;
  },
  async createCustomer(data) {
    try {
      return await CustomerRepository.create(data);
    } catch (err) {
      if (err.code === 'P2002') {
        const conflictErr = new Error('Un profil client existe déjà avec ces informations uniques');
        conflictErr.status = 409;
        throw conflictErr;
      }
      throw err;
    }
  },
  async updateCustomer(id, data, user) {
    const customer = await CustomerService.getCustomerById(id, user);
    return await CustomerRepository.update(customer.id, data);
  },
  async deleteCustomer(id) {
    try {
      return await CustomerRepository.delete(id);
    } catch (err) {
      if (err.code === 'P2025') {
        const notFoundErr = new Error('Client introuvable');
        notFoundErr.status = 404;
        throw notFoundErr;
      }
      throw err;
    }
  }
};