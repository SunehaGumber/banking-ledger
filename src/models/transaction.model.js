const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
    fromAccount: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'account',
        required: [true, "transaction must be associated with a from account"],
        index:true,
    },
    toAccount: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'account',
        required: [true, "transaction must be associated with a from account"],
        index:true,
    },
    status: {
        type: String,
        enum: {
            values: ["PENDING", "COMPLETED", "FAILED", "REVERSED"],
            message:"Status can be either pending, completed, failed or reversed!"
        } ,
        default:"PENDING" 
    },
    amount: {
        type: Number,
        required: [true, "Amount is required for craeting a transaction"],
        min:[0,"Transaction amount can;t be negative"]
    },
    idempotencyKey: {
        type: String,
        required: [true, "idempotency key is required for creating a transaction"],
        index: true,
        unique:true
    }
}, {
    timestamps:true
})

const transactionModel = mongoose.model("transaction", transactionSchema); 

module.exports=transactionModel
