const Listing = require("../models/listing");

module.exports.index=async (req,res)=>{
    const allListings = await Listing.find({});
    res.render("listings/index.ejs",{allListings});
    };

    module.exports.renderNewForm =(req,res)=>{
  
    res.render("listings/new.ejs")
};

// module.exports.showListings = async (req, res) => {
//   try {
//     let { id } = req.params;
//     let listing = await Listing.findById(id)
//     .populate({
//       path:"reviews" ,
//       populate:{
//         path:"author"
//       },
//     })
//     .populate("Owner");
//     if(!listing){
//       req.flash("error","Listings you requested for does not exit");
//       res.redirect("/listings");
//     }
//     if (!listing) {
//       return res.status(404).send("Listing not found");
//     }
//     console.log(listing);
//     res.render("listings/show", { listing });
//   } catch (err) {
//     console.log(err);
//     res.status(500).send("Something went wrong");
//   }
// };


module.exports.showListings = async (req, res) => {
  let { id } = req.params;

  const listing = await Listing.findById(id)
    .populate({
      path: "reviews",
      populate: { path: "author" },
    })
    .populate("Owner");

  if (!listing) {
    req.flash("error", "Listing you requested does not exist");
    return res.redirect("/listings"); // ✅ STOP execution
  }

  res.render("listings/show", { listing });
};


module.exports.createListing = async(req,res,next)=>{

    //let{title,description,images,price,country,location} =req.body;in new.ejs we have made listing[title] here listing is object and their key is title
    // let listing =req.body.listing;
    // console.log(listing);
    // // if(!req.body.listing){
    // //     throw new ExpressError(400,"Send valid data for listings");
    // // }
    // const newListing = new Listing(req.body.listing)
    // if(!newListing.title){
    //     throw new ExpressError(400,"Title is missing");
    // }
    //  if(!newListing.description){
    //     throw new ExpressError(400,"Description is missing");
    // }
    //  if(!newListing.location){
    //     throw new ExpressError(400,"Location is missing");
    // }//instead of this we only wrriting follwoing code
    let url =req.file.path;
    let filename = req.file.filename;
    const newListing = new Listing(req.body.listing);
    newListing.Owner = req.user._id;
    newListing.image = {url,filename};
    await newListing.save();
    req.flash("success","New Listing Created!");
    res.redirect("/listings");

};

module.exports.renderEditForm =async (req,res)=>{

    let{id} =req.params;
    const listing = await Listing.findById(id);
    if(!listing){
      req.flash("error","Listing you requested for does not exit");
       return res.redirect("/listings");
    }

    let originalImageUrl = listing.image.url;
     originalImageUrl=originalImageUrl.replace("/upload","/upload/w_250");
    //req.flash("success"," Listing is edited!");
    res.render("listings/edit.ejs",{listing, originalImageUrl});

}

module.exports.updateListing = async(req,res)=>{
    let {id} = req.params;
    let listing = await Listing.findByIdAndUpdate(id,{...req.body.listing});

    if(typeof req.file !== "undefined"){
      let url= req.file.path;
      let filename = req.file.filename;
      listing.image ={url,filename};
      await listing.save();
    }
    
    req.flash("success","Listing updated!");
    res.redirect(`/listings/${id}`);
};

module.exports.destroyListing = async (req,res) =>{
    let {id} =req.params;
    let deletedListing = await Listing.findByIdAndDelete(id);
    console.log(deletedListing);
     req.flash("success"," Listing is Deleted!");
    res.redirect("/listings");
};