window.addEventListener('load', () => {
    const canvas = document.createElement('canvas');
    canvas.id = 'cat-playground';
    Object.assign(canvas.style, {
        position: 'fixed',
        top: '0',
        left: '0',
        width: '100vw',
        height: '100vh',
        pointerEvents: 'none',
        zIndex: '10000',
        display: 'block',
    });
    document.body.appendChild(canvas);

    const ctx = canvas.getContext('2d');
    const img = new Image();
    img.src = '/cat/cat.png';

    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    class Frame {
        constructor() {
            this.animateType = 0;
            this.animateFrame = 0;
            this.ticks = 0;
        }
        dy() { return this.animateType * 32; }
        dx() { return this.animateFrame * 32; }
        change(type) {
            this.animateType = type;
            this.animateFrame = 0;
            this.ticks = 0;
        }
        tick() {
            const types = {
                walk: [0, 1, 2, 3],
                sit: [0, 1, 2, 2, 2, 2, 3, 3, 3, 3],
                lick: [0, 0, 1, 1, 2, 2, 3, 3],
                sleep: [0, 1, 2, 3],
                curl: [0, 0, 0, 1, 1, 1, 2, 2, 2, 3, 3, 3],
                tail: [0, 0, 0, 1, 2, 3]
            };
            if (this.animateType <= 3) {
                this.animateFrame = types.walk[this.ticks % 4];
            } else if (this.animateType === 4) {
                this.animateFrame = types.sit[this.ticks < 10 ? this.ticks : (this.ticks - 10) % 8 + 2];
            } else if (this.animateType === 5) {
                this.animateFrame = types.lick[this.ticks % 8];
            } else if (this.animateType === 6) {
                this.animateFrame = types.sleep[this.ticks < 4 ? this.ticks : 3];
            } else if (this.animateType === 7) {
                this.animateFrame = types.curl[this.ticks % 12];
            } else if (this.animateType === 8) {
                this.animateFrame = types.tail[this.ticks % 6];
            }
            this.ticks++;
        }
    }

    class Action {
        constructor() {
            this.x = Math.random() * (window.innerWidth - 50);
            this.y = Math.random() * (window.innerHeight - 50);
            this.action = 1;
            this.frame = new Frame();
            this.frame.change(this.action);
            this.actionFrames = 32;
        }
        draw() {
            if (img.complete) {
                ctx.drawImage(img, this.frame.dx(), this.frame.dy(), 32, 32, this.x, this.y, 48, 48);
            }
        }
        nextAction() {
            this.action = Math.floor(Math.random() * 9);
            this.frame.change(this.action);
            this.actionFrames = Math.floor(Math.random() * 50) + 30;
        }
        tick() {
            this.actionFrames--;
            if (this.actionFrames <= 0) this.nextAction();
            this.frame.tick();
            const speed = 2;
            if (this.action === 0) this.y += speed;
            else if (this.action === 1) this.x += speed;
            else if (this.action === 2) this.y -= speed;
            else if (this.action === 3) this.x -= speed;
            if (this.x > canvas.width) this.x = -48;
            if (this.x < -48) this.x = canvas.width;
            if (this.y > canvas.height) this.y = -48;
            if (this.y < -48) this.y = canvas.height;
        }
    }

    const cat = new Action();

    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        cat.draw();
        cat.tick();
        setTimeout(() => {
            requestAnimationFrame(animate);
        }, 100);
    }

    if (img.complete) {
        animate();
    } else {
        img.onload = animate;
    }
});
