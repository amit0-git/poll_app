import mongoose from "mongoose";

const pollSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  options: {
    type: [String],
    required: true,
  },
  description: {
    type: String,
    required: true,
  },

  tally: {
    type: [Number],
    default: []
  },
  
  voters: {
    type: [mongoose.Schema.Types.ObjectId],
    ref: "User",
    default: []
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    index: true
  },
}, { timestamps: true });

const Poll = mongoose.model("Poll", pollSchema);
export default Poll;