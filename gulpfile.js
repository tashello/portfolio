const { src, dest, parallel, series } = require('gulp');
const cleanCSS = require('gulp-clean-css');
const uglify = require('gulp-uglify');
const imagemin = require('gulp-imagemin');
const webp = require('gulp-webp');
const del = require('del');

// Пути к файлам
const paths = {
	styles: {
		src: [
			'assets/css/*.css'
		],
		dest: 'dist/css/'
	},
	scripts: {
		src: [
			'assets/js/*.js'
		],
		dest: 'dist/js/'
	},
	images: {
		src: [
			'assets/img/*.{jpg,jpeg,png,svg}',
			'assets/icons/*.{png,svg}'
		],
		dest: 'dist/imgs/'
	},
	webp: {
		src: [
			'assets/img/*.{jpg,jpeg,png}',
			'assets/icons/*.png'
		],
		dest: 'dist/imgs/webp/'
	}
};

// Очистка папки dist
function clean() {
	return del(['dist/**', '!dist']);
}

// Минификация CSS
function css() {
	return src(paths.styles.src)
		.pipe(cleanCSS())
		.pipe(dest(paths.styles.dest));
}

// Минификация JS
function js() {
	return src(paths.scripts.src)
		.pipe(uglify())
		.pipe(dest(paths.scripts.dest));
}

// Сжатие изображений с imagemin
function images() {
	return src(paths.images.src)
		.pipe(imagemin([
			imagemin.mozjpeg({ 
				quality: 80, 
				progressive: true 
			}),
			imagemin.optipng({ 
				optimizationLevel: 5 
			}),
			imagemin.svgo({
				plugins: [
					{ removeViewBox: true },
					{ cleanupIDs: false }
				]
			})
		]))
		.pipe(dest(paths.images.dest));
}

// Конвертация в WebP
function convertWebp() {
	return src(paths.webp.src)
		.pipe(webp({
			quality: 80
		}))
		.pipe(dest(paths.webp.dest));
}

// Наблюдение за изменениями файлов
function watchFiles() {
	const { watch } = require('gulp');
	watch(paths.styles.src, css);
	watch(paths.scripts.src, js);
	watch(paths.images.src, parallel(images, convertWebp));
}

// Экспорт задач
exports.clean = clean;
exports.css = css;
exports.js = js;
exports.images = images;
exports.webp = convertWebp;
exports.watch = watchFiles;
exports.build = series(clean, parallel(css, js, images, convertWebp));
exports.default = exports.build;