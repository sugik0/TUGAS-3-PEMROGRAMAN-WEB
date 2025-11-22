Vue.component('login-modal', {
    props: ['isOpen'],
    template: `
    <div class="modal" :class="{ 'is-buka': isOpen }">
        <div class="modal-content" style="max-width: 400px;">
            <span class="close-btn" @click="$emit('close')">&times;</span>
            
            <form @submit.prevent="submitLogin" class="modal-form">
                <h2 style="text-align:center; color:#004a99;">Login SITTA</h2>
                
                <div class="form-group">
                    <label>Email</label>
                    <input type="email" v-model="email" placeholder="admin@ut.ac.id" required>
                </div>
                
                <div class="form-group">
                    <label>Password</label>
                    <input type="password" v-model="password" placeholder="admin123" required>
                </div>

                <button type="submit" class="add-btn" style="width:100%; margin-top:15px;">Masuk</button>
            </form>
        </div>
    </div>
    `,
    data() {
        return {
            email: '',
            password: ''
        }
    },
    methods: {
        submitLogin() {
            // Kirim data ke App.js
            this.$emit('login', {
                email: this.email,
                password: this.password
            });
            // Reset password setelah submit
            this.password = '';
        }
    }
});