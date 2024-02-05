const bcrypt = require('bcrypt');
const User = require('../models/User');
const dns = require('dns');

const check_ExistingUser = async (email) => {
    try {
        return await User.findOne({ email });
    }catch (err){
        throw err;
    }
}

const hashed_Password = async (password) => {
    try {
        return await bcrypt.hash(password, 16);
    } catch (err) {
        throw err;
    }
}

const check_Email_valide = async (email) => {
    try {
        const emailRegex = /^[A-Za-z0-9+_.-]+@(.+)$/;
        const isValidEmail = emailRegex.test(email);

        if (!isValidEmail) {
            return false;
        }

        const domain = email.split('@')[1];

        // check dns (MX)
        function resolveMxAsync(domain) {
            return new Promise((resolve, reject) => {
                dns.resolveMx(domain, (err, addresses) => {
                    if (err) {
                        reject(err);
                    } else {
                        resolve(addresses);
                    }
                });
            });
        }

        const mxRecords = await resolveMxAsync(domain);
        return !!(mxRecords && mxRecords.length > 0);
    }catch (err){
        throw err;
    }
}

const check_Password_require = (password) => {
    const pattern = /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[@#$%^&+=!/.]).{8,}$/;
    return pattern.test(password);
}

exports.new_User = async (req, res, next) => {
    try {
        const { nickname, password, email } = req.body;

        const checkUserEmail = await check_Email_valide(email);
        if (!checkUserEmail){
            return res.status(400).json({ message: 'User email not exists' });
        }

        const existingUser = await check_ExistingUser(email);
        if (existingUser){
            return res.status(400).json({ message: 'User email already exists' });
        }

        const check_password_require = check_Password_require(password);
        if (!check_password_require){
            return res.status(400).json({ message: 'Password does not meet requirements' });
        }

        const role = ["ROLE_USER"];
        const hashedPassword = await hashed_Password(password);
        const newUser = new User({ nickname, password: hashedPassword, email , role });
        await newUser.save();

        res.status(201).json({ message: 'User registered successfully' });
    } catch (err) {
        next(err);
    }
}

exports.Login = async (req, res, next) => {
    try{
        const { password, email } = req.body;

        const checkUserEmail = await check_Email_valide(email);
        const existingUser = await check_ExistingUser(email);

        if (!checkUserEmail || !existingUser){
            return res.status(400).json({ message: 'User email not exists' });
        }

        const isPasswordValid = await bcrypt.compare(password, existingUser.password);

        if (isPasswordValid) {
        
            if (res.status !== 200 || (req.session.userId === null || req.session.userId === undefined)){
                return res.status(400).json({ message: 'User already logged in' });
            };

            req.session.userId = existingUser._id;

            return res.status(200).json({ message: 'Login successful', userId: req.session.userId});
        } else {
            return res.status(400).json({ message: 'Incorrect password' });
        }
    }catch (err){
        next(err);
    }
}

exports.Update_Nickname = async (req, res, next) => {
    try{
        const { nickname } = req.body;
        const userId = req.session.userId;

        if (!userId){
            return res.status(400).json({ message: 'User not logged in' });
        }

        await User.updateOne({ _id: userId }, { nickname });
        res.status(200).json({ message: 'Nickname updated successfully' });
    }catch (err){
        next(err);
    }
};