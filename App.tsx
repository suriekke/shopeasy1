import React, { useState, useMemo, useCallback, useRef, useEffect } from 'react';
import { Header } from './components/Header';
import { CategoryNav } from './components/CategoryNav';
import { ProductGrid } from './components/ProductGrid';
import { Cart } from './components/Cart';
import { LocationModal } from './components/LocationModal';
import { SupportModal } from './components/SupportModal';
import { CheckoutPage } from './components/CheckoutPage';
import { OrderSuccessPage } from './components/OrderSuccessPage';
import { ProfilePage } from './components/ProfilePage';
import { WishlistPage } from './components/WishlistPage';
import { OrderPage } from './components/OrderPage';
import { RefundsPage } from './components/RefundsPage';
import { GiftCardPage } from './components/GiftCardPage';
import { SavedAddressesPage } from './components/SavedAddressesPage';
import { RewardsPage } from './components/RewardsPage';
import { PaymentManagementPage } from './components/PaymentManagementPage';
import { SuggestProductsPage } from './components/SuggestProductsPage';
import { NotificationsPage } from './components/NotificationsPage';
import { GeneralInfoPage, InfoPage } from './components/GeneralInfoPage';
import { ProductDetailPage } from './components/ProductDetailPage';
import { Banner } from './components/Banner';
import { Footer } from './components/Footer';
import { LoginModal } from './components/LoginModal';
import { CATEGORIES, PRODUCTS, SUB_CATEGORIES, ORDERS, REFUNDS, GIFT_CARDS, SAVED_ADDRESSES, REWARDS, PAYMENT_METHODS, NOTIFICATIONS } from './constants';
import type { CartItem, View, Order, Refund, GiftCard, Address, Reward, PaymentMethod, Notification, Location, SubCategory, Product, UserProfile } from './types';

// Mock User Database
const initialUsers: Record<string, UserProfile> = {
    '9876543210': {
        name: 'Ananya Sharma',
        phoneNumber: '9876543210',
        avatar: 'https://i.pravatar.cc/150?u=ananya',
        password: 'password123',
    },
};

const formatAddressToLocation = (address: Address): Location => ({
    address: `${address.type} - ${address.line1}, ${address.city}`,
    deliveryTime: 'Delivering in 10 mins',
});

const App: React.FC = () => {
    // --- STATE MANAGEMENT ---
    
    // View & Navigation State
    const [view, setView] = useState<View>('HOME');
    const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
    const [selectedInfoPageTitle, setSelectedInfoPageTitle] = useState<string>('');

    // Authentication State
    const [usersDb, setUsersDb] = useState<Record<string, UserProfile>>(initialUsers);
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
    const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
    const [mockOtp, setMockOtp] = useState<string | null>(null);

    // Core Feature State
    const [cartItems, setCartItems] = useState<CartItem[]>([]);
    const [isCartOpen, setIsCartOpen] = useState(false);
    const [wishlist, setWishlist] = useState<number[]>([6, 14]);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState<string>('All');
    const [selectedSubCategory, setSelectedSubCategory] = useState<string | null>(null);
    const subCategoryScrollerRef = useRef<HTMLDivElement>(null);

    // Modal State
    const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
    const [isSupportModalOpen, setIsSupportModalOpen] = useState(false);
    
    // Data State
    const [orders, setOrders] = useState<Order[]>(ORDERS);
    const [refunds, setRefunds] = useState<Refund[]>(REFUNDS);
    const [giftCards, setGiftCards] = useState<GiftCard[]>(GIFT_CARDS);
    const [savedAddresses, setSavedAddresses] = useState<Address[]>(SAVED_ADDRESSES);
    const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>(PAYMENT_METHODS);
    const [notifications, setNotifications] = useState<Notification[]>(NOTIFICATIONS);
    const [location, setLocation] = useState<Location>({ address: 'Set your location', deliveryTime: '...' });
    const [lastPaymentMethod, setLastPaymentMethod] = useState('');

    // --- DERIVED STATE ---
    const cartTotal = useMemo(() => cartItems.reduce((total, item) => total + item.price * item.quantity, 0), [cartItems]);
    const cartItemCount = useMemo(() => cartItems.reduce((sum, item) => sum + item.quantity, 0), [cartItems]);
    
    const filteredProducts = useMemo(() => {
        let products = PRODUCTS;
        if (selectedCategory !== 'All') {
            products = products.filter(p => p.category === selectedCategory);
        }
        if (selectedSubCategory) {
            products = products.filter(p => p.subCategory === selectedSubCategory);
        }
        if (searchQuery) {
            products = products.filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()));
        }
        return products;
    }, [selectedCategory, selectedSubCategory, searchQuery]);
    
    // --- AUTHENTICATION HANDLERS ---
    
    const generateOtp = () => {
        const otp = Math.floor(1000 + Math.random() * 9000).toString();
        setMockOtp(otp);
        return otp;
    };

    const handleCheckUserExists = useCallback((phone: string) => !!usersDb[phone], [usersDb]);

    const handleLogin = useCallback((phone: string, pass: string): boolean => {
        const user = usersDb[phone];
        if (user && user.password === pass) {
            setIsLoggedIn(true);
            setCurrentUser(user);
            setIsLoginModalOpen(false);
            setMockOtp(null);
            return true;
        }
        return false;
    }, [usersDb]);

    const handleSignupRequestOtp = useCallback(() => { generateOtp(); }, []);

    const handleSignupVerifyOtp = useCallback((otp: string) => otp === mockOtp, [mockOtp]);

    const handleCreateAccount = useCallback((phone: string, name: string, pass: string) => {
        const newUser: UserProfile = {
            phoneNumber: phone,
            name,
            password: pass,
            avatar: `https://i.pravatar.cc/150?u=${phone}`
        };
        setUsersDb(prevDb => ({ ...prevDb, [phone]: newUser }));
        setCurrentUser(newUser);
        setIsLoggedIn(true);
        setIsLoginModalOpen(false);
        setMockOtp(null);
    }, []);

    const handleForgotPasswordRequestOtp = useCallback((phone: string): boolean => {
        if (usersDb[phone]) {
            generateOtp();
            return true;
        }
        return false;
    }, [usersDb]);

    const handleResetPassword = useCallback((phone: string, newPass: string) => {
        const user = usersDb[phone];
        if (user) {
            const updatedUser = { ...user, password: newPass };
            setUsersDb(prevDb => ({ ...prevDb, [phone]: updatedUser }));
            setIsLoginModalOpen(false);
            setMockOtp(null);
        }
    }, [usersDb]);

    const handleLogout = useCallback(() => {
        setIsLoggedIn(false);
        setCurrentUser(null);
        setCartItems([]);
        setView('HOME');
    }, []);

    const handleUpdateUser = useCallback((updatedProfile: UserProfile) => {
        if (!currentUser) return;
        const updatedUser = { ...currentUser, name: updatedProfile.name };
        setCurrentUser(updatedUser);
        setUsersDb(prevDb => ({
            ...prevDb,
            [updatedUser.phoneNumber]: updatedUser,
        }));
    }, [currentUser]);

    // --- GENERAL HANDLERS ---
    
    const handleAddToCart = useCallback((product: Product) => {
        setCartItems(prevItems => {
            if (prevItems.length === 0) setIsCartOpen(true);
            const existingItem = prevItems.find(item => item.id === product.id);
            if (existingItem) {
                return prevItems.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
            }
            return [...prevItems, { ...product, quantity: 1 }];
        });
    }, []);
    
    const handleAddToCartWithQuantity = useCallback((product: Product, quantity: number) => {
        setCartItems(prevItems => {
             if (prevItems.length === 0) setIsCartOpen(true);
            const existingItem = prevItems.find(item => item.id === product.id);
            if (existingItem) {
                return prevItems.map(item => item.id === product.id ? { ...item, quantity: item.quantity + quantity } : item);
            }
            return [...prevItems, { ...product, quantity }];
        });
    }, []);

    const handleUpdateQuantity = useCallback((productId: number, quantity: number) => {
        setCartItems(prevItems => {
            if (quantity <= 0) {
                return prevItems.filter(item => item.id !== productId);
            }
            return prevItems.map(item => item.id === productId ? { ...item, quantity } : item);
        });
    }, []);

    const handleToggleWishlist = useCallback((productId: number) => {
        setWishlist(prev => prev.includes(productId) ? prev.filter(id => id !== productId) : [...prev, productId]);
    }, []);

    const handleSetLocation = useCallback((location: Location) => {
        setLocation(location);
        setIsLocationModalOpen(false);
    }, []);

    const handleSelectAddress = useCallback((address: Address) => {
        setLocation(formatAddressToLocation(address));
    }, []);

    const handleAddAddress = useCallback((address: Omit<Address, 'id'>) => {
        const newAddress = { ...address, id: `ADDR-${Date.now()}` };
        setSavedAddresses(prev => [...prev, newAddress]);
    }, []);
    
    const handleRemoveAddress = useCallback((addressId: string) => {
        setSavedAddresses(prev => prev.filter(addr => addr.id !== addressId));
    }, []);
    
    const handleAddPaymentMethod = useCallback((method: Omit<PaymentMethod, 'id'>) => {
        const newMethod = { ...method, id: `PM-${Date.now()}` };
        setPaymentMethods(prev => [...prev, newMethod]);
    }, []);
    
    const handleRemovePaymentMethod = useCallback((methodId: string) => {
        setPaymentMethods(prev => prev.filter(m => m.id !== methodId));
    }, []);

    const handleAddGiftCard = useCallback((code: string): boolean => {
        if (code === 'SHOP-EASY-100') {
            const newCard: GiftCard = {
                id: `GC-${Date.now()}`, code: `XXXX-XXXX-${code.slice(-4)}`, balance: 100, expiryDate: '2026-12-31',
                transactions: [{ id: `TXN-${Date.now()}`, type: 'added', amount: 100, date: new Date().toISOString().split('T')[0], description: 'Added new gift card' }]
            };
            setGiftCards(prev => [...prev, newCard]);
            return true;
        }
        return false;
    }, []);

    const handleCancelOrder = useCallback((orderId: string) => {
        setOrders(prevOrders => prevOrders.map(o => o.id === orderId ? { ...o, status: 'Cancelled' } : o));
    }, []);
    
    const handleOrderPlaced = (paymentMethod: string) => {
        setLastPaymentMethod(paymentMethod);
        setCartItems([]);
    };

    const handleNavigateToInfo = (title: string) => {
        setSelectedInfoPageTitle(title);
        setView('INFO_PAGE');
    };

    const handleFooterCategorySelect = (subCategoryName: string) => {
        setSelectedSubCategory(subCategoryName);
        setSelectedCategory('All');
        setSearchQuery('');
        setView('HOME');
        window.scrollTo(0, 0);
    };

    const handleHomeClick = () => {
        setView('HOME');
        setSelectedCategory('All');
        setSelectedSubCategory(null);
        setSearchQuery('');
    };

    const handleCategorySelect = (categoryName: string) => {
        setSelectedCategory(categoryName);
        setSelectedSubCategory(null);
        setSearchQuery('');
        setView('HOME');
    };

    // --- UI Effects ---

    const [showLeftScroll, setShowLeftScroll] = useState(false);
    const [showRightScroll, setShowRightScroll] = useState(false);

    const checkScrollButtons = useCallback(() => {
        const el = subCategoryScrollerRef.current;
        if (el) {
            const hasOverflow = el.scrollWidth > el.clientWidth;
            setShowLeftScroll(hasOverflow && el.scrollLeft > 0);
            setShowRightScroll(hasOverflow && el.scrollLeft < el.scrollWidth - el.clientWidth - 1);
        }
    }, []);

    useEffect(() => {
        checkScrollButtons();
        const scroller = subCategoryScrollerRef.current;
        scroller?.addEventListener('scroll', checkScrollButtons);
        window.addEventListener('resize', checkScrollButtons);
        return () => {
            scroller?.removeEventListener('scroll', checkScrollButtons);
            window.removeEventListener('resize', checkScrollButtons);
        };
    }, [checkScrollButtons, filteredProducts]);

    const handleScroll = (direction: 'left' | 'right') => {
        const el = subCategoryScrollerRef.current;
        if (el) {
            const scrollAmount = direction === 'left' ? -el.clientWidth / 2 : el.clientWidth / 2;
            el.scrollBy({ left: scrollAmount, behavior: 'smooth' });
        }
    };
    
    // Auto-open location modal on first load
    useEffect(() => {
        const hasSetLocation = localStorage.getItem('shopeasy_location_set');
        if (!hasSetLocation) {
            setIsLocationModalOpen(true);
            localStorage.setItem('shopeasy_location_set', 'true');
        }
        if(savedAddresses.length > 0) {
            setLocation(formatAddressToLocation(savedAddresses[0]));
        }
    }, [savedAddresses]);


    // --- RENDER LOGIC ---

    const renderHomePage = () => (
        <>
            <CategoryNav categories={CATEGORIES} selectedCategory={selectedCategory} setSelectedCategory={handleCategorySelect} />
            <main className="max-w-7xl mx-auto p-4 md:p-6 space-y-8">
                <Banner title="Groceries in minutes?" description="Get your essentials delivered to your doorstep faster than ever." imageUrl="https://picsum.photos/id/1018/400/200" bgColor="bg-green-100" onOrderNow={() => {}}/>
                
                <div className="relative">
                    <div className="flex items-center space-x-2">
                         {showLeftScroll && (
                            <button onClick={() => handleScroll('left')} className="absolute -left-4 top-1/2 -translate-y-1/2 z-10 bg-white rounded-full p-1 shadow-md border"><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7"></path></svg></button>
                         )}
                        <div ref={subCategoryScrollerRef} className="flex space-x-4 overflow-x-auto scrollbar-hide py-2">
                             {SUB_CATEGORIES.map(sub => (
                                <button key={sub.name} onClick={() => setSelectedSubCategory(sub.name)} className={`flex-shrink-0 p-2 rounded-lg transition-colors ${selectedSubCategory === sub.name ? 'bg-brand-purple-light' : 'hover:bg-gray-100'}`}>
                                    <img src={sub.image} alt={sub.name} className="w-16 h-16 object-cover rounded-full mx-auto" />
                                    <p className="text-center text-sm font-medium mt-2">{sub.name}</p>
                                </button>
                            ))}
                        </div>
                        {showRightScroll && (
                             <button onClick={() => handleScroll('right')} className="absolute -right-4 top-1/2 -translate-y-1/2 z-10 bg-white rounded-full p-1 shadow-md border"><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"></path></svg></button>
                        )}
                    </div>
                </div>

                <ProductGrid
                    products={filteredProducts}
                    cartItems={cartItems}
                    wishlist={wishlist}
                    onAddToCart={(product) => handleAddToCart(product as Product)}
                    onUpdateQuantity={handleUpdateQuantity}
                    onToggleWishlist={handleToggleWishlist}
                    onProductSelect={(product) => { setSelectedProduct(product); setView('PRODUCT_DETAIL'); }}
                />
            </main>
        </>
    );

    const renderContent = () => {
        // Protected Views
        if (!isLoggedIn && (view === 'PROFILE' || view === 'CHECKOUT' || view === 'ORDERS' || view === 'WISHLIST')) {
            // Use effect to open modal to avoid issues during render
            useEffect(() => {
                setIsLoginModalOpen(true);
                setView('HOME');
            }, [view]);
            return renderHomePage();
        }

        switch (view) {
            case 'CHECKOUT': return <CheckoutPage cartItems={cartItems} total={cartTotal} setView={setView} location={location} onLocationChange={() => setIsLocationModalOpen(true)} savedAddresses={savedAddresses} onSelectAddress={handleSelectAddress} onOrderPlaced={handleOrderPlaced} />;
            case 'SUCCESS': return <OrderSuccessPage setView={setView} paymentMethod={lastPaymentMethod} />;
            case 'PROFILE': return <ProfilePage user={currentUser} onUpdateUser={handleUpdateUser} setView={setView} onOpenSupport={() => setIsSupportModalOpen(true)} onLogout={handleLogout} />;
            case 'WISHLIST': return <WishlistPage wishlistedProducts={PRODUCTS.filter(p => wishlist.includes(p.id))} cartItems={cartItems} wishlist={wishlist} onAddToCart={(p) => handleAddToCart(p)} onUpdateQuantity={handleUpdateQuantity} onToggleWishlist={handleToggleWishlist} onProductSelect={(p) => { setSelectedProduct(p); setView('PRODUCT_DETAIL'); }} setView={setView} />;
            case 'ORDERS': return <OrderPage orders={orders} setView={setView} onCancelOrder={handleCancelOrder} onOpenSupport={() => setIsSupportModalOpen(true)} />;
            case 'GIFT_CARDS': return <GiftCardPage giftCards={giftCards} setView={setView} onAddGiftCard={handleAddGiftCard} />;
            case 'REFUNDS': return <RefundsPage refunds={refunds} setView={setView} />;
            case 'SAVED_ADDRESSES': return <SavedAddressesPage addresses={savedAddresses} setView={setView} onAddAddress={handleAddAddress} onRemoveAddress={handleRemoveAddress} />;
            case 'REWARDS': return <RewardsPage rewards={REWARDS} setView={setView} />;
            case 'PAYMENT_MANAGEMENT': return <PaymentManagementPage methods={paymentMethods} setView={setView} onAddMethod={handleAddPaymentMethod} onRemoveMethod={handleRemovePaymentMethod} />;
            case 'SUGGEST_PRODUCTS': return <SuggestProductsPage setView={setView} />;
            case 'NOTIFICATIONS': return <NotificationsPage notifications={notifications} setView={setView} />;
            case 'GENERAL_INFO': return <GeneralInfoPage setView={setView} onNavigateToInfo={handleNavigateToInfo} />;
            case 'INFO_PAGE': return <InfoPage title={selectedInfoPageTitle} setView={setView} />;
            case 'PRODUCT_DETAIL': return selectedProduct ? <ProductDetailPage product={selectedProduct} wishlist={wishlist} cartItems={cartItems} onAddToCartWithQuantity={handleAddToCartWithQuantity} onToggleWishlist={handleToggleWishlist} setView={setView} /> : renderHomePage();
            case 'HOME':
            default:
                return renderHomePage();
        }
    };

    return (
        <div className="flex flex-col min-h-screen">
            <Header
                onCartClick={() => setIsCartOpen(true)}
                onLocationClick={() => setIsLocationModalOpen(true)}
                onSupportClick={() => setIsSupportModalOpen(true)}
                onProfileClick={() => isLoggedIn ? setView('PROFILE') : setIsLoginModalOpen(true)}
                onHomeClick={handleHomeClick}
                cartItemCount={cartItemCount}
                onSearch={setSearchQuery}
                searchQuery={searchQuery}
                location={location}
                isLoggedIn={isLoggedIn}
            />
            <div className="flex-grow">
                {renderContent()}
            </div>
            <Footer onCategorySelect={handleFooterCategorySelect} />

            {/* Modals */}
            <Cart isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} cartItems={cartItems} onUpdateQuantity={handleUpdateQuantity} total={cartTotal} onCheckout={() => { setIsCartOpen(false); setView('CHECKOUT'); }}/>
            <LocationModal isOpen={isLocationModalOpen} onClose={() => setIsLocationModalOpen(false)} onSetLocation={handleSetLocation} savedAddresses={savedAddresses} />
            <SupportModal isOpen={isSupportModalOpen} onClose={() => setIsSupportModalOpen(false)} />
            <LoginModal 
                isOpen={isLoginModalOpen} 
                onClose={() => setIsLoginModalOpen(false)}
                onCheckUserExists={handleCheckUserExists}
                onLogin={handleLogin}
                onRequestOtp={handleSignupRequestOtp}
                onVerifyOtp={handleSignupVerifyOtp}
                onCreateAccount={handleCreateAccount}
                onRequestPasswordResetOtp={handleForgotPasswordRequestOtp}
                onResetPassword={handleResetPassword}
                mockOtp={mockOtp}
            />
        </div>
    );
};

export default App;