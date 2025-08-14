import mongoose from "mongoose";

const MediaSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, "Please Provide the title"]
    },
    type:{
        type: String,
        enum: ['video','audio'],
        required: true
    },
    file_url:{
        type: String,
        required: [true, "file url not found"]
    },
    cloudinary_public_id: {
        type: String,
        required: true
    }
},{timestamps : true})

const Media = mongoose.model("Media", MediaSchema);

export default Media;