const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
    email: {
        type: String,
        required: [true, "Email is necessary to create account!"],
        lowercase: true,
        match: [/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,"Invalid email address"],
        trim: true,
        unique:[true,"Email already exists!"]
    },
    username: {
        type: String,
        required: [true, "username is necessary.."],
    },
    password: {
        type: String,
        required: [true, "Password is mandatory!"],
        select: false,
        minlength:[6,"password must be atleast of 6 characters!"]
    },
    systemUser: {
        type: Boolean,
        default: false,
        immutable: true,
        select:false
    }
}, {
    timestamps:true,
})
userSchema.pre('save', async function () {
    if (!this.isModified('password')) {
        return;
    }
    const hash = await bcrypt.hash(this.password, 10);
    this.password = hash;
    return;
})

userSchema.methods.comparePassword = async function (password) {
    return await bcrypt.compare(password, this.password);
}
const userModel = mongoose.model('user', userSchema);

module.exports = userModel;
