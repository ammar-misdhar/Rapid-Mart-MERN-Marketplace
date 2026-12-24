import customerModel from "../model/customerModel.js";
import sessionModel from "../model/sessionModel.js";
import bcrypt from "bcrypt"
//post new customer
const postCustomer = async (req, res) => {
    const { userName, firstName, lastName, email, password, contact, address } = req.body;
    try {
        const existingCustomer = await customerModel.findOne({ email: email })
        if (existingCustomer) {
            return res.status(400).json({ message: "customer already existed" });
        }

        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(password, saltRounds);

        const newCustomer = new customerModel({ userName, firstName, lastName, email, password: hashedPassword, contact, address });
        await newCustomer.save()
        res.status(200).json(newCustomer)
    } catch (error) {
        console.log(error);
        res.status(500).json({ massage: error.massage })
    }
}

//get customer by token for nav bar
const getCustomerByID = async (req, res) => {
    const id = req.user.id;
    try {
        const customer = await customerModel.findById(id)
            .select('firstName lastName address contact authProvider')
        res.status(200).json(customer)
    } catch (error) {
        console.log(error)
        res.status(500).json({ message: error.message })
    }
}

//get seller by id for manage seller profile
const getCustomerByIDForProfile = async (req, res) => {
    const id = req.user.id;
    try {
        const customer = await customerModel.findById(id)
            .select('userName firstName lastName email address contact authProvider')
        res.status(200).json(customer)
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: error.message })
    }
}

//update seller
const putCustomer = async (req, res) => {
    const id = req.user.id
    const { userName, firstName, lastName, email, contact, currentPassword, newPassword, address } = req.body;
    try {
        const exsistCustomer = await customerModel.findById(id);
        if (!exsistCustomer) return res.status(403).json("User not found");

        const data = {
            userName: userName,
            firstName: firstName,
            lastName: lastName,
            email: email,
            contact: contact,
            address: address
        }
        const verifyExsistEmail = await customerModel.findOne({ email: email, _id: { $ne: id } });
        if (verifyExsistEmail) return res.status(400).json({ message: "invalid email" });

        if (newPassword) {
            // Google-only accounts have no local password to change
            if (exsistCustomer.authProvider === "google" || !exsistCustomer.password) {
                return res.status(400).json({ message: "Password changes are managed by your Google account" });
            }
            if (!currentPassword) return res.status(400).json({ message: "Current password is required" });

            const validCurrentPass = await bcrypt.compare(currentPassword, exsistCustomer.password);
            if (validCurrentPass) {
                const saltRounds = 10;
                const hashedPassword = await bcrypt.hash(newPassword, saltRounds);
                data.password = await hashedPassword
            } else {
                return res.status(400).json({ message: "invalid current password" });
            }
        }

        const updateCustomer = await customerModel.findByIdAndUpdate(id, { $set: data }, { new: true })

        // Revoke all other logged-in devices whenever password is changed
        if (newPassword && req.user?.sessionId) {
            await sessionModel.deleteMany({
                userId: id,
                role: "customer",
                _id: { $ne: req.user.sessionId }
            });
        }

        res.status(200).json(updateCustomer);

    } catch (error) {
        console.log(error);
        res.status(500).json({ message: error.message })
    }
}

export { postCustomer, getCustomerByID, putCustomer, getCustomerByIDForProfile }


