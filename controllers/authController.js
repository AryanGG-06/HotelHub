const { check, validationResult } = require('express-validator');
const Home = require('../models/homeModel');

const User = require('../models/userModel');
const bcrypt = require('bcryptjs');

exports.getLogin = (req,res,next) =>{
    console.log("login page")
    res.render('auth/login', {title: 'login',
         isLoggedIn: false,
         errorMessage: [''],
         oldInput: { email: '' },
         user: {}
         }
    )
}

exports.postLogin = async (req,res,next) => {
    console.log(req.body)
    const {email, password} = req.body;
    const user = await User.findOne({email})

    if(!user){
        return res.status(422).render('auth/login', {
            title: 'login',
            isLoggedIn: false,
            errorMessage: ['-Invalid email or password'],
            oldInput: { email },
            user: {}
        })
    }

    const isMatch = await bcrypt.compare(password, user.password);

    console.log(isMatch)

    if(!isMatch){
        return res.status(422).render('auth/login', {
            title: 'login',
            isLoggedIn: false,
            errorMessage: ['-Invalid email or password'],
            oldInput: { email },
            user: {}
        })
    }
    req.session.isLoggedIn = true;
    req.session.user = {
        _id: user._id.toString(),
        email: user.email,
        userType: user.userType
    };
    await req.session.save();

    

    res.redirect('/')

}

exports.postLogout = (req,res,next) =>{
    req.session.isLoggedIn = false;
    res.redirect('/')
}

exports.getSignup = (req,res,next) =>{
    req.session.isLoggedIn = false;
    res.render('auth/signup', {title: 'signup', isLoggedIn: false, user: {}})
}

exports.postSignup = [
    check('firstName')
    .notEmpty()
    .withMessage('-First name is required')
    .isLength({min: 2})
    .withMessage('-First name must be at least 2 characters long')
    .matches(/^[A-Za-z]+$/)
    .withMessage('-First name must contain only letters'),

    check('lastName')
    .notEmpty()
    .withMessage('-Last name is required')
    .trim()
    .isLength({min: 2})
    .withMessage('-Last name must be at least 2 characters long')
    .matches(/^[A-Za-z]+$/)
    .withMessage('-Last name must contain only letters'),

    check('email')
    .isEmail()
    .withMessage('-Please enter a valid email address')
    .normalizeEmail(),

    check('password')
    .notEmpty()
    .withMessage('-Password is required')
    .isLength({min: 8})
    .withMessage('-Password must be at least 8 characters long')
    .matches(/[A-Z]/)
    .withMessage('-Password must contain at least one uppercase letter')
    .matches(/[a-z]/)
    .withMessage('-Password must contain at least one lowercase letter')
    .matches(/[0-9]/)
    .withMessage('-Password must contain at least one number'),

    check('confirmPassword')
    .notEmpty()
    .withMessage('-Confirm password is required')
    .custom((value, {req}) => {
        if (value !== req.body.password) {
            throw new Error('-Passwords do not match');
        }
        return true;
    }),

    check('userType')
    .notEmpty()
    .withMessage('-User type is required')
    .isIn(['guest', 'host'])
    .withMessage('-User type must be either guest or host'),


    (req,res,next) =>{
        const {firstName, lastName, email, password, confirmPassword, userType} = req.body;
        const errors = validationResult(req);

        if(!errors.isEmpty()){
            return res.status(422).render('auth/signup', {
                title: 'signup',
                isLoggedIn: false,
                errorMessage: errors.array().map(err => err.msg),
                oldInput: { firstName, lastName, email, password, confirmPassword, userType},
                user: {}
            })
        }

        bcrypt.hash(password, 12)
        .then(hashedPassword =>{
        const user = new User({firstName, lastName, email, password: hashedPassword, userType});
        user.save()
        }).then(() => {
            res.redirect('/auth/login')
        }).catch(err => {
            return res.status(422).render('auth/signup', {
                title: 'signup',
                isLoggedIn: false,
                errorMessage: [err.message],
                oldInput: { firstName, lastName, email, password, confirmPassword, userType},
                user: {}
            })

        })
    }
]

      
