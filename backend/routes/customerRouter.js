import express from 'express'
import { getCustomerByID, getCustomerByIDForProfile, postCustomer, putCustomer } from '../controllers/customerController.js';
import protect from '../middleware/authMiddleware.js';

const customerRouter = express.Router();

//post new customer
customerRouter.post('/new-customer', postCustomer);
//get customer by token for nav bar
customerRouter.get('/customer/profile', protect('customer'), getCustomerByID);
//get seller by id token for get seller manage profile details
customerRouter.get('/customer/profile-details', protect('customer'), getCustomerByIDForProfile);

customerRouter.patch('/customer/update', protect('customer'), putCustomer);

export default customerRouter