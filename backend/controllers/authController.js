import customerModel from "../model/customerModel.js";
import sellerModel from "../model/sellerModel.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt"
import 'dotenv/config';

const customerLogin = async (req, res) => {
    const { email, password } = req.body;

    try {
        if (!email || !password) {
            return res.status(400).json({ message: "Email and password are required" });
        }
        // 2. Query customer database
        const customer = await customerModel.findOne({ email });
        // Generic security response: Avoid revealing if user exists or not
        if (!customer) {
            return res.status(401).json({ message: "Invalid email or password" });
        }
        // 3. Compare hashed password
        const isMatch = await bcrypt.compare(password, customer.password);
        if (!isMatch) {
            return res.status(401).json({ message: "Invalid email or password" });
        }

        const token = jwt.sign(
            { id: customer._id, role: "customer" },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        );

        res.status(200).json({ token: token });
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: error.message })
    }
}

const sellerLogin = async (req, res) => {
    const { email, password } = req.body;

    try {
        if (!email || !password) {
            return res.status(400).json({ message: "Email and password are required" });
        }
        // 2. Query customer database
        const seller = await sellerModel.findOne({ email });
        // Generic security response: Avoid revealing if user exists or not
        if (!seller) {
            return res.status(401).json({ message: "Invalid email or password" });
        }

        const isMatch = await bcrypt.compare(password, seller.password);
        if (!isMatch) {
            return res.status(401).json({ message: "Invalid email or password" });
        }

        //Generate the Token
        const token = jwt.sign(
            { id: seller._id, role: "seller" },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        )

        res.status(200).json({ token: token });

    } catch (error) {
        console.log(error);
        res.status(500).json({ message: error.message })
    }
}

export { customerLogin, sellerLogin }