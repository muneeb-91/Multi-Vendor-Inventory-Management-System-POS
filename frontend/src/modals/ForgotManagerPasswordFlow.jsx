import { useState } from "react";

import VendorPasswordModal from "./VendorPasswordModal.jsx";
import ResetManagerPasswordModal from "./ResetManagerPasswordModal.jsx";

const ForgotManagerPasswordFlow = ({ manager, onClose }) => {
  const [verifiedVendorPassword, setVerifiedVendorPassword] = useState("");

  if (!verifiedVendorPassword) {
    return (
      <VendorPasswordModal
        title="Verify Vendor Password"
        description={`Enter your vendor password to change ${manager?.name || "this manager"}'s password.`}
        onVerified={setVerifiedVendorPassword}
        onClose={onClose}
      />
    );
  }

  return (
    <ResetManagerPasswordModal
      manager={manager}
      vendorPassword={verifiedVendorPassword}
      onClose={onClose}
    />
  );
};

export default ForgotManagerPasswordFlow;
