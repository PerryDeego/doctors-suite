import Joi from 'joi';
import { SPECIALITY_NAMES } from '../constants/specialities.js';

const addressSchema = Joi.object({
  line1: Joi.string().trim().min(1).required(),
  line2: Joi.string().trim().allow('', null),
  city: Joi.string().trim().min(1).required(),
  state: Joi.string().trim().min(1).required(),
  zipcode: Joi.string().trim().min(2).required(),
});

export const doctorSchema = Joi.object({
  name: Joi.string().trim().min(2).max(100).required(),
  email: Joi.string().trim().email().required(),
  password: Joi.string().min(8).max(128).required(),
  speciality: Joi.string().trim().valid(...SPECIALITY_NAMES).required(),
  degree: Joi.string().trim().required(),
  experience: Joi.string().trim().required(),
  about: Joi.string().trim().min(10).max(2000).required(),
  address: addressSchema.required(),
  available: Joi.boolean().required(),
  fees: Joi.number().positive().required(),
});
