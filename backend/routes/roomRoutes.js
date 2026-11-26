const express = require("express");
const router = express.Router();
const { upload } = require("../config/cloudinary");

const {
  createRoom,
  getAllRooms,
  getMyRooms,
  getSingleRoom,
  updateRoom,
  deleteRoom,
} = require("../controller/roomController");

const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");

// Collection routes: /api/rooms

router
  .route("/")
  .get(getAllRooms)
  .post(protect, authorize("owner"), upload.array("images", 5), createRoom);

// Owner's own rooms (available + booked)
router.get("/my-rooms", protect, authorize("owner"), getMyRooms);

// Single item routes: /api/rooms/:id 
router
  .route("/:id")
  .get(getSingleRoom)
  .put(protect, authorize("owner", "admin"), updateRoom)
  .delete(protect, authorize("owner", "admin"), deleteRoom);

module.exports = router;
