var app = new Vue({
    el: '#app',
    data: {
        currentTab: 'home',
        dataSiap: false,
        
        // State Global
        state: {
            stok: [],
            tracking: {},
            upbjjList: [],
            kategoriList: [],
            pengirimanList: [],
            paketList: [],
            dataPengguna: [],
        },

        // State Login
        isLoggedIn: false,
        showLoginModal: false,
        loginForm: { email: '', password: '' },

        // Data Header
        user: { nama: '' },
        waktuSekarang: '00:00:00',
        greetingText: 'Selamat Datang',
        
        // Loading State
        isLoading: false,
        error: null,

        // State Modal Stok
        isModalOpen: false,
        modalTitle: '',
        modeModal: 'tambah',
        bukuForm: { kode: '', judul: '', kategori: '', upbjj: '', harga: 0, qty: 0, safety: 10, cover: 'assets/img/std_buku.jpg' },
        
        // State Modal DO
        isModalDoOpen: false, 
    },
    
    created() {
        this.cekStatusLogin();
        this.loadLocalData();
        this.ambilDataOnline();
        this.mulaiJam();
        this.updateGreeting();
    },

    computed: {
        // Nomor DO Otomatis
        nomorDoOtomatis() {
            const tahun = new Date().getFullYear();
            const trackingData = this.state.tracking || {}; 
            const jumlahData = Object.keys(trackingData).length;
            const sequence = (jumlahData + 1).toString().padStart(4, '0');
            return `DO${tahun}-${sequence}`;
        }
    },

    methods: {
        // --- 1. LOAD DATA LOKAL JSON---
        async loadLocalData() {
            const localData = await apiService.getLocalData();
            if (localData) {
                this.state.upbjjList = localData.upbjjList;
                this.state.kategoriList = localData.kategoriList;
                this.state.pengirimanList = localData.pengirimanList;
                this.state.paketList = localData.paketList || localData.paket; 
                
                this.state.tracking = localData.tracking || {}; 
                
                this.dataSiap = true;
            }
        },

        // --- 2. LOAD DATA DARI API SERVER MYSQL https://api.geprekndut.my.id/api.php ---
        ambilDataOnline() {
            var vm = this;
            vm.isLoading = true;
            vm.error = null;

            apiService.getOnlineData()
                .then(function (response) {
                    const apiData = response.data;

                    // Update Stok dari Database
                    if (apiData.stok) {
                        vm.state.stok = apiData.stok;
                   }

                    // Update User dari Database (hanya ambil data user, belum termasuk verifikasi login)
                    if (apiData.users) {
                        vm.state.dataPengguna = apiData.users;
                    }

                    vm.isLoading = false;
                })
                .catch(function (error) {
                    vm.isLoading = false;
                    if (error.response) {
                        vm.error = "Error: " + error.message;
                    }
                    console.error(vm.error);
                });
        },

        // --- 3. LOGIN & LOGOUT ---
        cekStatusLogin() {
            const savedUser = localStorage.getItem('loggedInUser');
            if (savedUser) {
                this.user.nama = savedUser;
                this.isLoggedIn = true;
            } else {
                this.isLoggedIn = false;
                this.currentTab = 'home';
            }
        },
        
        handleLogin(credentials) {
            const email = credentials.email.trim().toLowerCase();
            const pass = credentials.password;

            if (!this.state.dataPengguna || this.state.dataPengguna.length === 0) {
                 alert("Data pengguna sedang dimuat, coba sesaat lagi."); return;
            }
            
            const foundUser = this.state.dataPengguna.find(u => 
                u.email.toLowerCase() === email && u.password === pass
            );

            if (foundUser) {
                alert("Login Berhasil! Selamat datang, " + foundUser.nama);
                localStorage.setItem('loggedInUser', foundUser.nama);
                this.user.nama = foundUser.nama;
                this.isLoggedIn = true;
                this.showLoginModal = false;
                this.currentTab = 'home';
            } else {
                alert("Email atau Password salah!");
            }
        },

        logout() {
            if(confirm("Apakah Anda yakin ingin keluar?")) {
                localStorage.removeItem('loggedInUser');
                this.isLoggedIn = false;
                this.user.nama = '';
                this.currentTab = 'home';
                alert("Anda telah logout.");
            }
        },

        // --- 4. HEADER ---
        mulaiJam() {
            setInterval(() => {
                this.waktuSekarang = new Date().toLocaleTimeString('id-ID');
                this.updateGreeting();
            }, 1000);
        },
        
        updateGreeting() {
            const hour = new Date().getHours();
            if (hour < 11) this.greetingText = 'Selamat Pagi';
            else if (hour < 15) this.greetingText = 'Selamat Siang';
            else if (hour < 19) this.greetingText = 'Selamat Sore';
            else this.greetingText = 'Selamat Malam';
        },

        // --- 5. FORM MODAL STOK ---
        handleBukaModalTambah() {
            this.modeModal = 'tambah';
            this.modalTitle = 'Tambah Data Baru';
            this.bukuForm = { kode: '', judul: '', kategori: '', upbjj: '', harga: 0, qty: 0, safety: 10, cover: 'assets/img/std_buku.jpg'};
            this.isModalOpen = true;
        },
        
        handleBukaModalEdit(buku) {
            this.modeModal = 'edit';
            this.modalTitle = 'Edit Data Stok';
            this.bukuForm = JSON.parse(JSON.stringify(buku));
            this.isModalOpen = true;
        },

        handleSimpanStok(formData) {
             if (this.modeModal === 'tambah') {
                const exists = this.state.stok.find(b => b.kode === formData.kode);
                if(exists) { alert("Kode buku sudah ada!"); return; }
                this.state.stok.push(formData);
                alert("Data stok berhasil ditambahkan!");
            } else {
                const index = this.state.stok.findIndex(b => b.kode === formData.kode);
                if (index !== -1) {
                    Vue.set(this.state.stok, index, formData);
                    alert("Data stok berhasil diperbarui!");
                }
            }
            this.isModalOpen = false;
        },
        
        // --- 6. FORM MODAL DO ---
        handleBukaModalDo() {
            this.isModalDoOpen = true;
        },
        
        handleSimpanDO(formData) {
            const nomorBaru = this.nomorDoOtomatis; 
            
            const dataBaru = {
                nomorDO: nomorBaru,
                nim: formData.nim,
                nama: formData.nama,
                status: 'Baru Dibuat',
                ekspedisi: formData.ekspedisi,
                tanggalKirim: formData.tanggalKirim,
                paket: formData.paketKode,
                total: formData.paketTerpilih ? formData.paketTerpilih.harga : 0,
                perjalanan: [
                    { waktu: new Date().toLocaleString('id-ID'), keterangan: 'Order DO dibuat.' }
                ]
            };

            Vue.set(this.state.tracking, nomorBaru, dataBaru);

            alert(`DO Baru ${nomorBaru} Berhasil Dibuat!`);
            this.isModalDoOpen = false; 
        },
    }
});