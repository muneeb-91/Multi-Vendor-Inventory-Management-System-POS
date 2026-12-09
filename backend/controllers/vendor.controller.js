import mongoose from "mongoose";
import User from "../models/user.model.js";
import Vendor from "../models/vendor.model.js";
import bcrypt from "bcrypt";
import { generateToken } from "../utils/generateToken.js";

export const registerVendor = async (req, res) => {
  const {
    ownerName,
    shopName,
    email,
    phone,
    password,
    confirm_password,
    businessAddress,
  } = req.body;

  const getDuplicateEmail = await User.findOne({ email: email });
  if (getDuplicateEmail) throw "This user is already registered";

  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await User.create(
      [
        {
          email,
          password: hashedPassword,
          role: "vendor",
        },
      ],
      { session },
    );

    const vendor = await Vendor.create(
      [
        {
          userId: user[0]._id,
          ownerName,
          shopName,
          phone,
          businessAddress,
        },
      ],
      { session },
    );

    await session.commitTransaction();
    const accessToken = generateToken(user[0]._id, res);

    res.status(201).json({
      success: true,
      message: "Registration successful, waiting for admin approval",
      accessToken,
    });
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
};

export const getVendorRequests = async (req, res) => {
  const vendorRequests = await Vendor.find({
    status: "pending",
  }).sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    vendorRequests,
  });
};

export const updateVendorStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  const allowedStatuses = [
    "pending",
    "active",
    "suspended",
    "rejected",
  ];

  if (!allowedStatuses.includes(status)) {
    throw "Invalid vendor status.";
  }

  const vendor = await Vendor.findById(id);

  if (!vendor) {
    throw "Vendor not found.";
  }

  vendor.status = status;
  await vendor.save();

  res.status(200).json({
    success: true,
    message: `Vendor ${status} successfully.`,
    vendor,
  });
};

const toVendorProfile = (vendor, email) => ({
  id: vendor._id,
  ownerName: vendor.ownerName || "",
  shopName: vendor.shopName || "",
  phone: vendor.phone || "",
  businessAddress: vendor.businessAddress || "",
  status: vendor.status || "",
  email: email || "",
});

export const getVendorProfile = async (req, res) => {
  let vendor = null;
  if (req.user.vendorId) vendor = await Vendor.findById(req.user.vendorId);
  if (!vendor) vendor = await Vendor.findOne({ userId: req.user._id || req.user.id });
  if (!vendor) {
    return res.status(404).json({ success: false, error: "Vendor profile not found." });
  }

  res.status(200).json({ success: true, vendor: toVendorProfile(vendor, req.user.email) });
};

export const updateVendorProfile = async (req, res) => {
  const { ownerName, shopName, phone, businessAddress } = req.body;

  let vendor = null;
  if (req.user.vendorId) vendor = await Vendor.findById(req.user.vendorId);
  if (!vendor) vendor = await Vendor.findOne({ userId: req.user._id || req.user.id });
  if (!vendor) {
    return res.status(404).json({ success: false, error: "Vendor profile not found." });
  }

  const nextOwner = ownerName !== undefined ? String(ownerName).trim() : vendor.ownerName;
  const nextShop = shopName !== undefined ? String(shopName).trim() : vendor.shopName;
  const nextPhone = phone !== undefined ? String(phone).trim() : vendor.phone;
  const nextAddress = businessAddress !== undefined ? String(businessAddress).trim() : vendor.businessAddress;

  if (!nextOwner || !nextShop || !nextPhone || !nextAddress) {
    return res.status(400).json({ success: false, error: "Shop name, owner name, phone, and business address are required." });
  }

  vendor.ownerName = nextOwner;
  vendor.shopName = nextShop;
  vendor.phone = nextPhone;
  vendor.businessAddress = nextAddress;
  await vendor.save();

  res.status(200).json({
    success: true,
    message: "Business information updated successfully.",
    vendor: toVendorProfile(vendor, req.user.email),
  });
};

export const changeVendorPassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    return res
      .status(400)
      .json({ success: false, error: "Current and new password are required." });
  }

  if (String(newPassword).length < 8) {
    return res.status(400).json({
      success: false,
      error: "New password must be at least 8 characters.",
    });
  }

  const user = await User.findById(req.user._id);
  if (!user) {
    return res.status(404).json({ success: false, error: "User not found." });
  }

  const isMatch = await bcrypt.compare(String(currentPassword), user.password);
  if (!isMatch) {
    return res
      .status(400)
      .json({ success: false, error: "Current password is incorrect." });
  }

  const salt = await bcrypt.genSalt(10);
  user.password = await bcrypt.hash(String(newPassword), salt);
  await user.save();

  res.status(200).json({
    success: true,
    message: "Password updated successfully.",
  });
};
