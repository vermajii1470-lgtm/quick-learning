const User = require("../models/user");

exports.getUsers = async (req, res) => {
    try {
        const users = await User.find().sort({ createdAt: -1, _id: -1 });
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: "Failed to fetch users", error: error.message });
    }
};

exports.register = async (req, res) => {
    try {
        const { name, email, password, role = "Student" } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({ message: "name, email, and password are required" });
        }

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(409).json({ message: "A user with this email already exists" });
        }

        const user = new User({
            name,
            email,
            password,
            role,
            status: "Active",
            progress: 0,
        });

        await user.save();
        res.status(201).json(user);
    } catch (error) {
        res.status(500).json({ message: "Failed to register user", error: error.message });
    }
};

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: "email and password are required" });
        }

        const user = await User.findOne({ email });
        if (!user || user.password !== password) {
            return res.status(401).json({ message: "Invalid email or password" });
        }

        res.json(user);
    } catch (error) {
        res.status(500).json({ message: "Login failed", error: error.message });
    }
};

exports.updateUserStatus = async (req, res) => {
    try {
        const { status } = req.body;

        if (!["Active", "Inactive"].includes(status)) {
            return res.status(400).json({ message: "Status must be Active or Inactive" });
        }

        const updatedUser = await User.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true }
        );

        if (!updatedUser) {
            return res.status(404).json({ message: "User not found" });
        }

        res.json(updatedUser);
    } catch (error) {
        res.status(500).json({ message: "Failed to update user status", error: error.message });
    }
};

exports.deleteUser = async (req, res) => {
    try {
        const deletedUser = await User.findByIdAndDelete(req.params.id);

        if (!deletedUser) {
            return res.status(404).json({ message: "User not found" });
        }

        res.json({ message: "User deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: "Failed to delete user", error: error.message });
    }
};

exports.updateUserProfile = async (req, res) => {
    try {
        const { usageRole, lastClass, currentClass, aptitudeScore } = req.body;
        
        const updateData = {};
        if (usageRole !== undefined) updateData.usageRole = usageRole;
        if (lastClass !== undefined) updateData.lastClass = lastClass;
        if (currentClass !== undefined) updateData.currentClass = currentClass;
        if (aptitudeScore !== undefined) updateData.aptitudeScore = aptitudeScore;

        const updatedUser = await User.findByIdAndUpdate(
            req.params.id,
            { $set: updateData },
            { new: true }
        );

        if (!updatedUser) {
            return res.status(404).json({ message: "User not found" });
        }

        res.json(updatedUser);
    } catch (error) {
        res.status(500).json({ message: "Failed to update profile", error: error.message });
    }
};
