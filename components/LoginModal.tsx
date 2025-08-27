import React, { useState, useEffect } from 'react';

type Step = 'phone' | 'loginPassword' | 'signupOtp' | 'signupNamePass' | 'forgotPasswordOtp' | 'forgotPasswordNewPass';

interface LoginModalProps {
    isOpen: boolean;
    onClose: () => void;
    onCheckUserExists: (phoneNumber: string) => boolean;
    onLogin: (phoneNumber: string, password: string) => boolean;
    onRequestOtp: (phoneNumber: string) => void;
    onVerifyOtp: (otp: string) => boolean;
    onCreateAccount: (phoneNumber: string, name: string, password: string) => void;
    onRequestPasswordResetOtp: (phoneNumber: string) => boolean;
    onResetPassword: (phoneNumber: string, newPass: string) => void;
    mockOtp: string | null;
}

export const LoginModal: React.FC<LoginModalProps> = ({ isOpen, onClose, onCheckUserExists, onLogin, onRequestOtp, onVerifyOtp, onCreateAccount, onRequestPasswordResetOtp, onResetPassword, mockOtp }) => {
    // State for the entire flow
    const [step, setStep] = useState<Step>('phone');
    const [phoneNumber, setPhoneNumber] = useState('');
    const [password, setPassword] = useState('');
    const [otp, setOtp] = useState('');
    const [name, setName] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const [countdown, setCountdown] = useState(0);

    // Reset state when modal is closed
    useEffect(() => {
        if (!isOpen) {
            setTimeout(() => {
                setStep('phone');
                setPhoneNumber('');
                setPassword('');
                setOtp('');
                setName('');
                setNewPassword('');
                setConfirmPassword('');
                setError('');
                setCountdown(0);
            }, 300); // Delay for closing animation
        }
    }, [isOpen]);

    // Countdown timer for OTP
    useEffect(() => {
        let timer: ReturnType<typeof setTimeout>;
        if (countdown > 0) {
            timer = setTimeout(() => setCountdown(countdown - 1), 1000);
        }
        return () => clearTimeout(timer);
    }, [countdown]);

    const handlePhoneSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        if (phoneNumber.length !== 10 || !/^\d{10}$/.test(phoneNumber)) {
            return setError('Please enter a valid 10-digit phone number.');
        }
        const userExists = onCheckUserExists(phoneNumber);
        if (userExists) {
            setStep('loginPassword');
        } else {
            onRequestOtp(phoneNumber);
            setStep('signupOtp');
            setCountdown(30);
        }
    };

    const handleLoginSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        const success = onLogin(phoneNumber, password);
        if (!success) {
            setError('Incorrect password. Please try again.');
        }
    };

    const handleSignupOtpSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        const success = onVerifyOtp(otp);
        if (success) {
            setStep('signupNamePass');
        } else {
            setError('Incorrect OTP. Please try again.');
        }
    };
    
    const handleCreateAccountSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        if (!name.trim()) return setError('Please enter your name.');
        if (newPassword.length < 6) return setError('Password must be at least 6 characters.');
        if (newPassword !== confirmPassword) return setError('Passwords do not match.');
        onCreateAccount(phoneNumber, name, newPassword);
    };

    const handleForgotPassword = () => {
        setError('');
        const success = onRequestPasswordResetOtp(phoneNumber);
        if (success) {
            setStep('forgotPasswordOtp');
            setCountdown(30);
        } else {
            setError('Could not initiate password reset for this number.');
        }
    };

    const handleResetOtpSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        const success = onVerifyOtp(otp);
        if (success) {
            setStep('forgotPasswordNewPass');
        } else {
            setError('Incorrect OTP. Please try again.');
        }
    };

    const handleResetPasswordSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        if (newPassword.length < 6) return setError('Password must be at least 6 characters.');
        if (newPassword !== confirmPassword) return setError('Passwords do not match.');
        onResetPassword(phoneNumber, newPassword);
    };
    
    const handleResendOtp = (context: 'signup' | 'reset') => {
        if (countdown > 0) return;
        if (context === 'signup') onRequestOtp(phoneNumber);
        if (context === 'reset') onRequestPasswordResetOtp(phoneNumber);
        setCountdown(30);
    }
    
    const renderStep = () => {
        switch (step) {
            case 'phone':
                return (
                    <div className="text-center">
                        <h2 className="text-2xl font-bold mb-4">Login or Sign Up</h2>
                        <form onSubmit={handlePhoneSubmit} className="space-y-6">
                            <input 
                                type="tel" 
                                value={phoneNumber} 
                                onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, ''))} 
                                placeholder="Enter your phone number" 
                                className="w-full p-3 border-2 border-gray-300 focus:border-brand-purple focus:outline-none focus:ring-0 rounded-lg" 
                                maxLength={10} 
                                autoFocus 
                            />
                            <button 
                                type="submit" 
                                className="w-full bg-brand-purple text-white font-bold py-3 rounded-lg hover:bg-opacity-90 transition disabled:opacity-50" 
                                disabled={phoneNumber.length !== 10}
                            >
                                Continue
                            </button>
                        </form>
                    </div>
                );
            case 'loginPassword':
                return (
                    <>
                        <h2 className="text-2xl font-bold mb-2">Enter Password</h2>
                        <p className="text-sm text-gray-600 mb-4">Logging in as +91 {phoneNumber}. <button onClick={() => setStep('phone')} className="text-brand-purple font-semibold">Change</button></p>
                        <form onSubmit={handleLoginSubmit}>
                            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" className="w-full my-4 p-3 border rounded-lg" autoFocus />
                            <button type="submit" className="w-full bg-brand-purple text-white font-bold py-3 rounded-lg">Login</button>
                            <button type="button" onClick={handleForgotPassword} className="text-sm text-brand-purple font-semibold mt-4 hover:underline">Forgot Password?</button>
                        </form>
                    </>
                );
            case 'signupOtp':
            case 'forgotPasswordOtp':
                const isSignup = step === 'signupOtp';
                return (
                    <>
                        <h2 className="text-2xl font-bold mb-2">Verify OTP</h2>
                        <p className="text-sm text-gray-600 mb-4">Enter the 4-digit code sent to +91 {phoneNumber}. <button onClick={() => setStep('phone')} className="text-brand-purple font-semibold">Change</button></p>
                        {mockOtp && <div className="my-4 p-2 bg-yellow-100 text-yellow-800 text-center rounded-md font-mono">Demo OTP: {mockOtp}</div>}
                        <form onSubmit={isSignup ? handleSignupOtpSubmit : handleResetOtpSubmit}>
                            <input type="tel" value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))} placeholder="----" className="w-full text-center text-2xl tracking-[1em] py-3 border rounded-lg" maxLength={4} autoFocus />
                            <div className="text-sm text-center mt-4">
                                Didn't receive code? <button type="button" onClick={() => handleResendOtp(isSignup ? 'signup' : 'reset')} disabled={countdown > 0} className="font-semibold text-brand-purple disabled:text-gray-400">Resend OTP {countdown > 0 ? `in ${countdown}s` : ''}</button>
                            </div>
                            <button type="submit" className="w-full mt-4 bg-brand-purple text-white font-bold py-3 rounded-lg" disabled={otp.length !== 4}>Verify</button>
                        </form>
                    </>
                );
            case 'signupNamePass':
                return (
                    <>
                        <h2 className="text-2xl font-bold mb-2">Create Your Account</h2>
                        <p className="text-sm text-gray-600 mb-4">Just a few more details to get started.</p>
                        <form onSubmit={handleCreateAccountSubmit} className="space-y-4">
                            <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Enter your name" className="w-full p-3 border rounded-lg" autoFocus />
                            <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="Create a password" className="w-full p-3 border rounded-lg" />
                            <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Confirm your password" className="w-full p-3 border rounded-lg" />
                            <button type="submit" className="w-full bg-brand-purple text-white font-bold py-3 rounded-lg">Create Account</button>
                        </form>
                    </>
                );
            case 'forgotPasswordNewPass':
                return (
                    <>
                        <h2 className="text-2xl font-bold mb-2">Set New Password</h2>
                        <p className="text-sm text-gray-600 mb-4">Create a new secure password for your account.</p>
                        <form onSubmit={handleResetPasswordSubmit} className="space-y-4">
                            <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="New password" className="w-full p-3 border rounded-lg" autoFocus />
                            <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Confirm new password" className="w-full p-3 border rounded-lg" />
                            <button type="submit" className="w-full bg-brand-purple text-white font-bold py-3 rounded-lg">Reset Password</button>
                        </form>
                    </>
                );
            default: return null;
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm transform transition-all relative">
                <button onClick={onClose} className="absolute top-3 right-3 text-gray-400 hover:text-gray-600 text-2xl" aria-label="Close login modal">&times;</button>
                <div className="p-8">
                    {renderStep()}
                    {error && <p className="text-red-500 text-sm mt-4 text-center">{error}</p>}
                </div>
            </div>
        </div>
    );
};