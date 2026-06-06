module.exports = (fn) => {//Baar Baar try and catch likhne se bachne ke liye ek function banaya hai jo baar baar try and catch likhne se bachata hai
    return (req, res, next) => {
        fn(req, res, next).catch(next);
    };
};