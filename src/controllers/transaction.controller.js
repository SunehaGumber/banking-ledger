const transactionModel = require('../models/transaction.model');
const accountModel = require('../models/account.model');
const ledgerModel = require('../models/ledger.model');
const emailService = require('../services/email.service');
const mongoose = require('mongoose');

async function createTransaction(req, res) {
    const { fromAccount, toAccount, amount, idempotencyKey } = req.body; 

    /**
     * Validate request
     */
 
    if (!fromAccount || !toAccount || !amount || !idempotencyKey) {
        return res.status(400 ).json({
            message:"FromAccount, toAccount, amount, IdempotencyKey are required."
        })
    }

    const fromUserAccount = await accountModel.findOne({
        _id:fromAccount,
    })

    const toUserAccount = await accountModel.findOne({
        _id:toAccount
    })

    if (!fromUserAccount || !toUserAccount) {
        return res.status(404).json({
            message:"invalid from or to account"
        })
    }

    /**
     * Validate idempotency key!
     */
 
    const isTransactionAlreadyExists = await transactionModel.findOne({
        idempotencyKey:idempotencyKey
    })
    if (isTransactionAlreadyExists) {
        if (isTransactionAlreadyExists.status === 'COMPLETED') {
            return res.status(200).json({
                message: "Transaction already processed!",
                transaction:isTransactionAlreadyExists,
            })
        }
        if (isTransactionAlreadyExists.status === 'PENDING') {
            return res.status(200).json({
                message: "Transaction is still processing!",
            })
        }
        if (isTransactionAlreadyExists.status === 'FAILED') {
            return res.status(500).json({
                message: "Transaction processing failed,please retry",
            })
        }
         if (isTransactionAlreadyExists.status === 'REVERSED') {
            return res.status(500).json({
                message: "Transaction was reversed,please retry",
            })
        }
    }

    /**
     * check account status
     */

    if (fromUserAccount.status !== 'ACTIVE' || toUserAccount.status !== "ACTIVE") {
        return res.status(400).json({
            message:"Both account's status must be active in order to process transaction"
        })
    }
    /**
     * Derive sender's balance from ledger
     */

    const balance = await fromUserAccount.getBalance()

    if (balance < amount) {
        return res.status(400).json({
            message:`Insufficient balance.Current balance is ${balance}. Requested amount is: ${amount}`
        })
    }

    /**
     * create a transaction
     */
    let transaction;
    try {
        const session = await mongoose.startSession()
        session.startTransaction()

         transaction = await transactionModel.create([{
            fromAccount,
            toAccount,
            amount,
            idempotencyKey,
            status: "PENDING"
        }], { session })
    
        const debitLedgerEntry = await ledgerModel.create([{
            account: fromAccount,
            amount,
            transaction: transaction[0]._id,
            type: "DEBIT"
        }], { session })
    
        await (() => {
            return new Promise((resolve) => setTimeout(resolve, 10 * 1000))
        })()
        const creditLedgerEntry = await ledgerModel.create([{
            account: toAccount,
            amount: amount,
            transaction: transaction[0]._id,
            type: "CREDIT"
        }], { session })

        await transactionModel.findOneAndUpdate(
            { _id: transaction[0]._id },
            { status: "COMPLETED" },
            { session }
        )

        await session.commitTransaction();
        session.endSession();

    } catch (error) {
        if (session) {
            await session.abortTransaction();
            session.endSession();
        }
        return res.status(400).json({
            message: "Transaction is pending due to some issue, please retry after sometime",
            error:error.message
        })
    }
    /**
     * Email service
     */

    await emailService.sendTransactionEmail(req.user.email, req.user.name, amount, toAccount)
    
    return res.status(201).json({
        message: "Transaction completed successfully!",
        transaction,
    }) 
}


async function createInitialFundsTransaction(req,res) {
    const { toAccount, amount, idempotencyKey } = req.body
     
    if (!toAccount || !amount || !idempotencyKey) {
        return res.status(401).json({
            message:"Details missing!"
        })
    }

    const toUserAccount = await accountModel.findOne({
       _id: toAccount
    })

    if (!toUserAccount) {
        return res.status(401).json({
            message:"Account doesn't exists!"
        })
    }
    //system user account to touseraccount[initial fund k liye]
    console.log(req.user);

    const fromUserAccount = await accountModel.findOne({});
    console.log("Found account:", fromUserAccount);

    if (!fromUserAccount) {
        return res.status(400).json({
            message:"System user account not found!"
        })
    }

    const session =await mongoose.startSession();
    session.startTransaction()

    const transaction =await transactionModel.create([{
        fromAccount: fromUserAccount._id,
        toAccount,
        amount,
        idempotencyKey,
        status:"PENDING"
    }],{session})

    const debitLedgerEntry = await ledgerModel.create([{
        account: fromUserAccount._id,
        amount:amount,
        transaction: transaction[0]._id,
        type:"DEBIT"
    }],{session})

    const creditLedgerEntry = await ledgerModel.create([{
        account: toAccount,
        amount: amount,
        transaction: transaction[0]._id,
        type:"CREDIT"
    }],{session})

    transaction[0].status = "COMPLETED"
    await transaction[0].save({ session })

    await session.commitTransaction(); 
    session.endSession();

    return res.status(201).json({
        message: "Initail funds transaction completed successfully!",
        transaction:transaction[0]
    })
}
module.exports={createTransaction,createInitialFundsTransaction}