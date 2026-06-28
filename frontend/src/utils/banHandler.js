export const detectAndHandleBan = async (user, token, navigate) => {

    // Check if user object indicates ban
    const isBannedFromUser =
        user?.isBanned === true ||
        user?.banned === true ||
        user?.accountStatus === 'banned' ||
        user?.status === 'suspended' ||
        user?.ban_status === true;

    if (isBannedFromUser) {
        

        const banReason = user.banReason ||
            user.suspensionReason ||
            user.message ||
            "Account suspended by administrator";

        // Store comprehensive ban details
        const banDetails = {
            reason: banReason,
            timestamp: new Date().toISOString(),
            caseId: `BAN-${Date.now().toString().slice(-6)}`,
            verifiedBy: 'user_object',
            userId: user._id || user.id,
            originalUserData: user // Store the full user data for reference
        };

        

        // Set ALL ban indicators
        localStorage.setItem('account_status', 'banned');
        localStorage.setItem('ban_details', JSON.stringify(banDetails));
        localStorage.setItem('force_ban_check', 'true');

        // Store user ID for verification
        if (user._id || user.id) {
            localStorage.setItem('banned_user_id', user._id || user.id);
        }

        // Clear auth token
        localStorage.removeItem('token');
        sessionStorage.clear();

        // Dispatch logout event
        const logoutEvent = new CustomEvent('userLoggedOut', {
            detail: { reason: 'banned', user: user, timestamp: new Date().toISOString() }
        });
        window.dispatchEvent(logoutEvent);

        return true; // Indicates ban was detected
    }

    return false; // No ban detected
};

export const setupBannedEnvironment = () => {
    

    // Clear authentication tokens
    localStorage.removeItem('token');
    sessionStorage.clear();

    // Ensure ban flags are set
    if (!localStorage.getItem('account_status')) {
        localStorage.setItem('account_status', 'banned');
    }

    if (!localStorage.getItem('force_ban_check')) {
        localStorage.setItem('force_ban_check', 'true');
    }

    // Ensure ban details exist
    if (!localStorage.getItem('ban_details')) {
        const defaultDetails = {
            reason: "Account suspended - verification required",
            timestamp: new Date().toISOString(),
            caseId: `BAN-${Date.now().toString().slice(-6)}`,
            verifiedBy: 'setup_environment'
        };
        localStorage.setItem('ban_details', JSON.stringify(defaultDetails));
    }

    // Dispatch logout event
    const logoutEvent = new CustomEvent('userLoggedOut', {
        detail: { reason: 'banned', timestamp: new Date().toISOString() }
    });
    window.dispatchEvent(logoutEvent);

    
};