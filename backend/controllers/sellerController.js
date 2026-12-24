import { json } from "express";
import sellerModel from "../model/sellerModel.js"
import sessionModel from "../model/sessionModel.js";
import bcrypt from "bcrypt"

//post new seller
const postSeller = async (req, res) => {
    const { userName, firstName, lastName, password, email, contact } = req.body

    try {
        const existingSeller = await sellerModel.findOne({ email: email })
        if (existingSeller) {
            return res.status(400).json({ message: "seller already existed" });
        }

        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(password, saltRounds);

        const newSeller = new sellerModel({ userName, firstName, lastName, password: hashedPassword, email, contact })
        await newSeller.save();
        res.status(200).json(newSeller);
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: error.message })
    }
}

//get seller by id for nav bar
const getSellerByID = async (req, res) => {
    const id = req.user.id;
    try {
        const seller = await sellerModel.findById(id)
            .select('firstName lastName contact authProvider')
        res.status(200).json(seller)
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: error.message })
    }
}

//get seller by id for manage seller profile
const getSellerByIDForProfile = async (req, res) => {
    const id = req.user.id;
    try {
        const seller = await sellerModel.findById(id)
            .select('userName firstName lastName email contact authProvider')
        res.status(200).json(seller)
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: error.message })
    }
}

//update seller
const putSeller = async (req, res) => {
    const id = req.user.id
    const { userName, firstName, lastName, email, contact, currentPassword, newPassword } = req.body;
    try {
        const exsistSeller = await sellerModel.findById(id);
        if (!exsistSeller) return res.status(403).json("User not found");

        const data = {
            userName: userName,
            firstName: firstName,
            lastName: lastName,
            email: email,
            contact: contact
        }
        const verifyExsistEmail = await sellerModel.findOne({ email: email, _id: { $ne: id } });
        if (verifyExsistEmail) return res.status(400).json({ message: "invalid email" });

        if (newPassword) {
            // Google-only accounts have no local password to change
            if (exsistSeller.authProvider === "google" || !exsistSeller.password) {
                return res.status(400).json({ message: "Password changes are managed by your Google account" });
            }
            if (!currentPassword) return res.status(400).json({ message: "Current password is required" });

            const validCurrentPass = await bcrypt.compare(currentPassword, exsistSeller.password);
            if (validCurrentPass) {
                const saltRounds = 10;
                const hashedPassword = await bcrypt.hash(newPassword, saltRounds);
                data.password = await hashedPassword
            } else {
                return res.status(400).json({ message: "invalid current password" });
            }
        }

        const updateSeller = await sellerModel.findByIdAndUpdate(id, { $set: data }, { new: true })

        // Revoke all other logged-in devices whenever password is changed
        if (newPassword && req.user?.sessionId) {
            await sessionModel.deleteMany({
                userId: id,
                role: "seller",
                _id: { $ne: req.user.sessionId }
            });
        }

        res.status(200).json(updateSeller);

    } catch (error) {
        console.log(error);
        res.status(500).json({ message: error.message })
    }
}

//delete seller not used yet
const deleteSeller = async (req, res) => {
    const id = req.user.id;
    try {
        await sellerModel.findByIdAndDelete(id)
        // Clean up active sessions if seller account is deleted
        await sessionModel.deleteMany({ userId: id, role: "seller" });
        res.status(204).end()
    } catch (error) {
        console.log(error);
        res.status(500), json({ message: error.message });
    }
}

export { postSeller, putSeller, deleteSeller, getSellerByID, getSellerByIDForProfile };