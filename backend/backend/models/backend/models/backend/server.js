const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const User = require('./models/User');
const Transaction = require('./models/Transaction');

const app = express();
app.use(express.json());
app.use(cors());

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/novabank';
mongoose.connect(MONGO_URI)
    .then(() => console.log('MongoDB Engine Pipeline Online.'))
    .catch(err => console.error('Database connection error:', err));

async function seedUser() {
    try {
        const userExist = await User.findOne({ username: 'user' });
        if (!userExist) {
            await User.create({ username: 'user', password: '1234', balance: 5000 });
            console.log('Demo target initialized: user / 1234 (Credited ₹5,000)');
        }
    } catch (err) {
        console.error('Seeding process skipped:', err);
    }
}
seedUser();

app.post('/api/login', async (req, res) => {
    const { username, password } = req.body;
    try {
        const user = await User.findOne({ username, password });
        if (user) {
            res.json({ success: true, userId: user._id, username: user.username });
        } else {
            res.status(401).json({ success: false, message: 'Invalid credentials' });
        }
    } catch (err) {
        res.status(500).json({ success: false, message: 'Server core exception' });
    }
});

app.get('/api/account/:userId', async (req, res) => {
    try {
        const user = await User.findById(req.params.userId);
        if (!user) return res.status(404).json({ message: 'Target profile missing' });
        
        const history = await Transaction.find({ userId: user._id }).sort({ date: -1 });
        res.json({ balance: user.balance, history });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/transaction', async (req, res) => {
    const { userId, type, amount } = req.body;
    
    try {
        const user = await User.findById(userId);
        if (!user) return res.status(404).json({ message: 'User profile mismatch' });

        if (type === 'Withdraw' && user.balance < amount) {
            return res.status(400).json({ message: 'Insufficient Ledger Balance' });
        }

        user.balance = type === 'Deposit' ? user.balance + amount : user.balance - amount;
        await user.save();

        await Transaction.create({ userId, type, amount });
        res.json({ success: true, balance: user.balance });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Application network listening via port: ${PORT}`));