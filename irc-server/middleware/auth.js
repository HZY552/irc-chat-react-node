const bcrypt = require('bcrypt');
const User = require('../models/User');
const dns = require('dns');
const jwt = require('jsonwebtoken'); // 引入jsonwebtoken
const SECRET_KEY = 'REDACTED';

const check_ExistingUser = async (email) => {
    try {
        return await User.findOne({ email });
    } catch (err) {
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

const check_Email_valid = async (email) => {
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
    } catch (err) {
        throw err;
    }
}

const check_Password_require = (password) => {
    const pattern = /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[@#$%^&+=!/.]).{8,}$/;
    return pattern.test(password);
}

exports.new_User = async (req, res, next) => {
    try {
        let { nickname, password, email } = req.body;

        const checkUserEmail = await check_Email_valid(email);
        if (!checkUserEmail) {
            return res.status(400).json({ message: 'User email not exists' });
        }

        const existingUser = await check_ExistingUser(email);
        if (existingUser) {
            return res.status(400).json({ message: 'User email already exists' });
        }

        const check_password_require = check_Password_require(password);
        if (!check_password_require) {
            return res.status(400).json({ message: 'Password does not meet requirements' });
        }
        
        const randomNumber = Math.floor(Math.random() * 10000);
        nickname = `${nickname}#${randomNumber}`;
        const role = ["ROLE_USER"];
        const hashedPassword = await hashed_Password(password);
        const newUser = new User({ nickname, password: hashedPassword, email, role });
        await newUser.save();

        res.status(201).json({ message: 'User registered successfully' });
    } catch (err) {
        next(err);
    }
}

exports.Login = async (req, res, next) => {
    try {
        const { password, email } = req.body;

        const checkUserEmail = await check_Email_valid(email);
        const existingUser = await check_ExistingUser(email);

        if (!checkUserEmail || !existingUser) {
            return res.status(400).json({ message: 'User email not exists' });
        }

        const isPasswordValid = await bcrypt.compare(password, existingUser.password);

        if (isPasswordValid) {
            // 生成JWT
            const token = jwt.sign({ userId: existingUser._id }, SECRET_KEY, { expiresIn: '8h' });

            return res.status(200).json({ message: 'Login successful', token });
        } else {
            return res.status(400).json({ message: 'Incorrect password' });
        }
    } catch (err) {
        next(err);
    }
};

exports.authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN
    if (token == null) return res.sendStatus(401);

    jwt.verify(token, SECRET_KEY, (err, user) => {
        if (err) return res.sendStatus(403); // Invalid token
        req.user = user;
        next();
    });

    res.status(200).json({ message: 'Token verified successfully' });
};

exports.Update_Nickname = async (req, res, next) => {
    try {
        let { nickname } = req.body;
        const authHeader = req.headers['authorization'];
        const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN
        if (token == null) return res.sendStatus(401);
        try {
            const decodedToken = jwt.verify(token, SECRET_KEY);
            const userId = decodedToken.userId;
            if (!userId) {
                return res.status(400).json({ message: 'User not logged in' });
            }
            const randomNumber = Math.floor(Math.random() * 10000);
            nickname = `${nickname}#${randomNumber}`;
            console.log(nickname);
            await User.updateOne({ _id: userId }, { nickname });

            res.status(200).json({ message: 'Nickname updated successfully' });
        }catch(err){
            next(err);
        }
    } catch (err) {
        next(err);
    }
};

exports.Logout = (req, res, next) => {
    // 让前端删除token
    res.status(200).json({ message: 'Logout successful' });
};

exports.get_user_nickname = async (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN
    if (token == null) return res.sendStatus(401);
    
    try{
        const decodedToken = jwt.verify(token, SECRET_KEY);
        const userId = decodedToken.userId;
        if (userId !== undefined && userId !== "") {
            const user = await User.findById(userId);
            const user_nickname = user ? user.nickname : null;
            res.status(200).json({ nickname: user_nickname });
        }else{
            res.status(400).json({ message: 'Nickname not found' });
        }
    }catch(err){
        next(err);
    }
};

exports.get_userIdByNickname = async (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN
    const { nickname } = req.body;
    if (token == null) return res.sendStatus(401);
    
    try{
        const decodedToken = jwt.verify(token, SECRET_KEY);
        const userId = decodedToken.userId;
        if (userId !== undefined && userId !== "") {
            const user = await User.findOne({ nickname });
            if (user === null) {
                return res.status(400).json({ message: 'Nickname not found' });
            }
            res.status(200).json({ id : user._id });
        }else{
            res.status(400).json({ message: 'Nickname not found' });
        }
    }catch(err){
        next(err);
    }
};

exports.get_userId = async (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN
    if (token == null) return res.sendStatus(401);
    
    try{
        const decodedToken = jwt.verify(token, SECRET_KEY);
        const userId = decodedToken.userId;
        if (userId !== undefined && userId !== "") {
            const user = await User.findById(userId);
            res.status(200).json({ user: user });
        }else{
            res.status(400).json({ message: 'Nickname not found' });
        }
    }catch(err){
        next(err);
    }
};

exports.get_userNicaknameById = async (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN
    if (token == null) return res.sendStatus(401);
    
    try{
        const userId = req.body.id;
        console.log(userId);
        if (userId !== undefined && userId !== "") {
            const user = await User.findById(userId);
            res.status(200).json({ nickname: user.nickname });
        }else{
            res.status(400).json({ message: 'Nickname not found' });
        }
    }catch(err){
        next(err);
    }
};