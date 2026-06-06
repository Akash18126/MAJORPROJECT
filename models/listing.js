const mongoose = require("mongoose");
const review = require("./review");
const Schema = mongoose.Schema;


const listingSchema = new Schema({
    title: {
        type: String,
        required: true
    },
    description: String,
    image: {
        filename: String,
        url: String
    },
    price: Number,
    location: String,
    country: String,
    reviews: [
        {
            type: mongoose.Schema.Types.ObjectId,  //ESKA TYPE OBJECTID HAI KYUNKI HUM REVIEW MODEL SE REFER KAR RAHE HAIN, AUR USKA ID STORE KARNA HAI
            ref: "Review"
        },
    ],
    owner: {
        type: Schema.Types.ObjectId,
        ref: "User"
    },
});

listingSchema.post("findOneAndDelete", async (listing) => {   //MIDDLEWARE TO DELETE ALL REVIEWS ASSOCIATED WITH A LISTING WHEN THE LISTING IS DELETED
    if (listing) {
        await review.deleteMany({
            _id: {
                $in: listing.reviews   //DELETE ALL REVIEWS WHOSE ID IS IN THE LISTING'S REVIEWS ARRAY
            }
        });
    }
});

const Listing = mongoose.model("Listing", listingSchema);
module.exports = Listing;