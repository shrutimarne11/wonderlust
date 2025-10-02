// const mongoose = require("mongoose");
// const initData = require("./data.js");
// //const Listing = require("../models/listning.js");
// const Listing =require ("../models/listing.js");

// const MONGO_URL="mongodb://127.0.0.1:27017/wonderlust";

// main ()
// .then(()=>{
//     console.log("Connected to DB");
// }).catch((err)=>{
//     console.log(err);
// });

// async function main(){
//     await mongoose.connect(MONGO_URL);
// }

// const initDB = async ()=>{
//     await Listing.deleteMany({});
//     await Listing.insertMany(initData.data);
//     console.log("Data was initialized");
// };

// initDB();

const mongoose = require("mongoose");
const initData = require("./data.js");
const Listing = require("../models/listing.js"); // adjust path if needed

const MONGO_URL = "mongodb://127.0.0.1:27017/wonderlust";

async function main() {
  await mongoose.connect(MONGO_URL);
  console.log(" Connected to DB");
}

const initDB = async () => {
  await Listing.deleteMany({});
  initData.data =initData.data.map((obj) =>({...obj,Owner:"68c7fa9ede0665621ed046c5"}));
  await Listing.insertMany(initData.data);
  console.log(" Data was initialized");
};

main()
  .then(() => initDB())
  .then(() => mongoose.connection.close())
  .catch((err) => console.log(err));
