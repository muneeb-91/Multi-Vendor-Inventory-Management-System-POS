import bcrypt from "bcrypt";
import mongoose from "mongoose";

import User from "../models/user.model.js";
import Manager from "../models/manager.model.js";
import {
  encryptPassword,
  decryptPassword,
  generateTemporaryPassword,
} from "../utils/passwordCrypto.js";

const assertVendorPassword = async (req) => {
  const vendorPassword = req.body?.vendorPassword;
  if (!vendorPassword) throw "Vendor password is required.";
  const vendorUser = await User.findById(req.user._id);
  if (!vendorUser) throw "Vendor account not found.";
  const valid = await bcrypt.compare(vendorPassword, vendorUser.password);
  if (!valid) throw "Invalid vendor password.";
};

export const addManager = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const {
      name,
      phone,
      email,
      password,
      confirm_password,
      status = "active",
    } = req.body;
    const existingUser = await User.findOne({ email });

    if (existingUser) throw "Email already exists.";

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const [user] = await User.create(
      [
        {
          email,
          password: hashedPassword,
          role: "manager",
        },
      ],
      { session },
    );

    const [manager] = await Manager.create(
      [
        {
          userId: user._id,
          vendorId: req.user.vendorId,
          name,
          phone,
          status,
          encryptedPassword: encryptPassword(password),
        },
      ],
      { session },
    );

    await session.commitTransaction();

    const populatedManager = await Manager.findById(manager._id)
      .populate("userId", "email")
      .select("-encryptedPassword");

    res.status(201).json({
      success: true,
      message: "Manager added successfully.",
      manager: populatedManager,
    });
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
};

export const getManagers = async (req, res) => {
  const managers = await Manager.find({
    vendorId: req.user.vendorId,
  })
    .populate("userId", "email")
    .select("-encryptedPassword")
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    managers,
  });
};

export const updateManager = async (req, res) => {
  const { id } = req.params;

  const { name, phone, email } = req.body;

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const manager = await Manager.findOne({
      _id: id,
      vendorId: req.user.vendorId,
    }).session(session);

    if (!manager) throw "Manager not found.";

    const existingUser = await User.findOne({
      email,
      _id: { $ne: manager.userId },
    }).session(session);

    if (existingUser) throw "Email already exists.";

    await User.findByIdAndUpdate(
      manager.userId,
      {
        email,
      },
      {
        new: true,
        runValidators: true,
        session,
      },
    );

    await Manager.findByIdAndUpdate(
      id,
      {
        name,
        phone,
      },
      {
        new: true,
        runValidators: true,
        session,
      },
    );

    await session.commitTransaction();

    const updatedManager = await Manager.findById(id).populate(
      "userId",
      "email",
    );

    res.status(200).json({
      success: true,
      message: "Manager updated successfully.",
      manager: updatedManager,
    });
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
};

export const toggleManagerStatus = async (req, res) => {
  const { id } = req.params;

  const manager = await Manager.findOne({
    _id: id,
    vendorId: req.user.vendorId,
  });

  if (!manager) throw "Manager not found.";

  manager.status = manager.status === "active" ? "suspended" : "active";

  await manager.save();

  res.status(200).json({
    success: true,
    message: `Manager ${manager.status} successfully.`,
    manager,
  });
};

export const deleteManager = async (req, res) => {
  const { id } = req.params;

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const manager = await Manager.findOne({
      _id: id,
      vendorId: req.user.vendorId,
    }).session(session);

    if (!manager) throw "Manager not found.";

    await Manager.deleteOne({ _id: manager._id }, { session });
    await User.deleteOne({ _id: manager.userId }, { session });

    await session.commitTransaction();

    res.status(200).json({
      success: true,
      message: "Manager removed successfully.",
    });
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
};

export const verifyVendorPassword = async (req, res) => {
  await assertVendorPassword(req);
  res.status(200).json({
    success: true,
    message: "Vendor password verified.",
  });
};

export const revealManagerPassword = async (req, res) => {
  await assertVendorPassword(req);

  const manager = await Manager.findOne({
    _id: req.params.id,
    vendorId: req.user.vendorId,
  });

  if (!manager) throw "Manager not found.";

  let password = decryptPassword(manager.encryptedPassword);
  let rotated = false;

  if (!password) {
    password = generateTemporaryPassword();
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    await User.findByIdAndUpdate(manager.userId, { password: hashedPassword });
    manager.encryptedPassword = encryptPassword(password);
    await manager.save();
    rotated = true;
  }

  res.status(200).json({
    success: true,
    password,
    rotated,
    message: rotated
      ? "No recoverable password was stored, so a new password was generated for this manager."
      : undefined,
  });
};

export const resetManagerPassword = async (req, res) => {
  const { newPassword, confirmPassword } = req.body;
  await assertVendorPassword(req);

  if (newPassword !== confirmPassword) throw "Passwords do not match.";

  const manager = await Manager.findOne({
    _id: req.params.id,
    vendorId: req.user.vendorId,
  });

  if (!manager) throw "Manager not found.";

  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(newPassword, salt);

  await User.findByIdAndUpdate(manager.userId, { password: hashedPassword });

  manager.encryptedPassword = encryptPassword(newPassword);
  await manager.save();

  res.status(200).json({
    success: true,
    message: "Manager password reset successfully.",
  });
};
