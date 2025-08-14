import mongoose from "mongoose";

const LogSchema = new mongoose.Schema({
    media_id:{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Media',
        required: true
    },
    viewed_by_ip:{
        type: [String],
        required: true
    },
    timestamp: {
        type: Date,
        default: Date.now,
        required: true
    }
});

const MediaViewLog = mongoose.model('MediaViewLog', LogSchema);

export default MediaViewLog;