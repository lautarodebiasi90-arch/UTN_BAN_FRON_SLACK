import mongoose from "mongoose"
import { USER_COLLECTION_NAME } from "./user.model.js"
import { WORKSPACE_COLLECTION_NAME } from "./workspace.model.js"

const directMessageSchema = new mongoose.Schema(
    {
        content: {
            type: String,
            required: true,
            trim: true,
            maxlength: 2000
        },
        id_receiver: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: USER_COLLECTION_NAME
        },
        id_sender: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: USER_COLLECTION_NAME
        },
        fk_id_espacio_trabajo: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: WORKSPACE_COLLECTION_NAME
        }
    },
    {
        timestamps: true
    }
);

directMessageSchema.index({ fk_id_espacio_trabajo: 1, createdAt: -1 });

export const DIRECTMESSAGE_COLLECTION_NAME = 'DirectMessage'
const directMessageModel = mongoose.model(DIRECTMESSAGE_COLLECTION_NAME, directMessageSchema);
export default directMessageModel;
