import { Router } from "express";
import { getCustomerDetails, sendEmailsToCustomers, getAllCustomers, createCustomer } from "../controllers/customer.controller";

const customerRouter = Router();

//working fine
customerRouter.get("/test", (req, res) => { res.json({ message: "Customer router is active" }); });
customerRouter.post("/", createCustomer); // Create a new customer
customerRouter.get("/all", getAllCustomers); // Get all customers
customerRouter.get("/:customer_id", getCustomerDetails); // Get customer details by ID

customerRouter.get("/sendemails", sendEmailsToCustomers); //this requires date in query params, and also since we get date and we send to al just a normal function we are doing here

export default customerRouter;