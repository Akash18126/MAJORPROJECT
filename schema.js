const Joi = require('joi'); //JOI KA USE SERVER-SIDE VALIDATION KE LIYE HOTA HAI, JO HUMARE DATA KO VALIDATE KARTA HAI BEFORE WE SAVE IT TO THE DATABASE.

module.exports.listingSchema = Joi.object({
    listing: Joi.object({
        title: Joi.string().required(),
        description: Joi.string().required(),
        location: Joi.string().required(),
        country: Joi.string().required(),
        price: Joi.number().required().min(0),
        image: Joi.object({
            url: Joi.string().allow("", null)
        }).allow("", null)
    }).required()
});

module.exports.reviewSchema = Joi.object({
    review: Joi.object({
        rating: Joi.number().required().min(1).max(5),
        comment: Joi.string().required(),
    }).required()
});