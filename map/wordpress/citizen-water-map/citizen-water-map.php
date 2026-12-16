<?php
/**
 * Plugin Name:       Citizen Water Map
 * Plugin URI:        https://github.com/geert2/water-management-brook-groundwater/tree/main/map
 * Description:       Map of the citizen-brook-groundwater sensor network: approved openSenseMap boxes, converted to water levels (m TAW, m below ground). Shortcode: [citizen_water_map].
 * Version:           0.1.0
 * Requires at least: 6.0
 * Requires PHP:      7.4
 * License:           MIT
 * Text Domain:       citizen-water-map
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'CWM_VERSION', '0.1.0' );
define( 'CWM_OPTION', 'citizen_water_map_settings' );

function cwm_defaults() {
	return array(
		'grouptag'        => 'citizen-brook-groundwater',
		'approved'        => '',
		'show_unapproved' => 0,
		'center_lat'      => '',
		'center_lng'      => '',
		'zoom'            => 9,
		'days'            => 7,
		'lang'            => 'nl',
	);
}

function cwm_settings() {
	return wp_parse_args( get_option( CWM_OPTION, array() ), cwm_defaults() );
}

/** Approved box IDs: one per line, "#" starts a comment (e.g. "64ab...  # Grote Beek, Jan"). */
function cwm_approved_ids( $text ) {
	$ids = array();
	foreach ( preg_split( '/\r\n|\r|\n/', (string) $text ) as $line ) {
		$line = trim( preg_replace( '/#.*$/', '', $line ) );
		if ( preg_match( '/^[a-f0-9]{24}$/i', $line ) ) {
			$ids[] = strtolower( $line );
		}
	}
	return array_values( array_unique( $ids ) );
}

// ---- Front end ----------------------------------------------------------------------------

add_action( 'wp_enqueue_scripts', function () {
	$base = plugin_dir_url( __FILE__ );
	// Leaflet is bundled with the plugin (no third-party CDN, so no visitor IP goes elsewhere).
	wp_register_style( 'cwm-leaflet', $base . 'vendor/leaflet/leaflet.css', array(), '1.9.4' );
	wp_register_script( 'cwm-leaflet', $base . 'vendor/leaflet/leaflet.js', array(), '1.9.4', true );
	wp_register_style( 'cwm-map', $base . 'citizen-water-map.css', array( 'cwm-leaflet' ), CWM_VERSION );
	wp_register_script( 'cwm-map', $base . 'citizen-water-map.js', array( 'cwm-leaflet' ), CWM_VERSION, true );
} );

add_shortcode( 'citizen_water_map', function ( $atts ) {
	$s    = cwm_settings();
	$atts = shortcode_atts(
		array(
			'height'          => '600px',
			'days'            => $s['days'],
			'zoom'            => $s['zoom'],
			'lang'            => $s['lang'],
			'show_unapproved' => $s['show_unapproved'] ? 'yes' : 'no',
		),
		$atts,
		'citizen_water_map'
	);

	wp_enqueue_style( 'cwm-map' );
	wp_enqueue_script( 'cwm-map' );

	$config = array(
		'grouptag'       => $s['grouptag'],
		'approved'       => cwm_approved_ids( $s['approved'] ),
		'showUnapproved' => in_array( strtolower( (string) $atts['show_unapproved'] ), array( '1', 'yes', 'true' ), true ),
		'zoom'           => (int) $atts['zoom'],
		'days'           => max( 1, min( 30, (int) $atts['days'] ) ),
		'lang'           => in_array( $atts['lang'], array( 'nl', 'en' ), true ) ? $atts['lang'] : 'nl',
	);
	if ( is_numeric( $s['center_lat'] ) && is_numeric( $s['center_lng'] ) ) {
		$config['center'] = array( (float) $s['center_lat'], (float) $s['center_lng'] );
	}

	$height = preg_match( '/^\d+(px|vh|em|rem|%)$/', $atts['height'] ) ? $atts['height'] : '600px';

	return sprintf(
		'<div class="citizen-water-map" style="height:%s" data-config="%s"></div>',
		esc_attr( $height ),
		esc_attr( wp_json_encode( $config ) )
	);
} );

// ---- Settings page (Settings > Citizen Water Map) ------------------------------------------

add_action( 'admin_init', function () {
	register_setting(
		'cwm',
		CWM_OPTION,
		array(
			'type'              => 'array',
			'sanitize_callback' => function ( $in ) {
				$d   = cwm_defaults();
				$out = array();
				$out['grouptag']        = sanitize_text_field( $in['grouptag'] ?? $d['grouptag'] );
				$out['approved']        = sanitize_textarea_field( $in['approved'] ?? '' );
				$out['show_unapproved'] = empty( $in['show_unapproved'] ) ? 0 : 1;
				$out['center_lat']      = is_numeric( $in['center_lat'] ?? '' ) ? (string) (float) $in['center_lat'] : '';
				$out['center_lng']      = is_numeric( $in['center_lng'] ?? '' ) ? (string) (float) $in['center_lng'] : '';
				$out['zoom']            = max( 1, min( 18, (int) ( $in['zoom'] ?? $d['zoom'] ) ) );
				$out['days']            = max( 1, min( 30, (int) ( $in['days'] ?? $d['days'] ) ) );
				$out['lang']            = in_array( $in['lang'] ?? '', array( 'nl', 'en' ), true ) ? $in['lang'] : 'nl';
				return $out;
			},
			'default'           => cwm_defaults(),
		)
	);
} );

add_action( 'admin_menu', function () {
	add_options_page( 'Citizen Water Map', 'Citizen Water Map', 'manage_options', 'citizen-water-map', 'cwm_settings_page' );
} );

function cwm_settings_page() {
	if ( ! current_user_can( 'manage_options' ) ) {
		return;
	}
	$s     = cwm_settings();
	$name  = CWM_OPTION;
	$count = count( cwm_approved_ids( $s['approved'] ) );
	?>
	<div class="wrap">
		<h1>Citizen Water Map</h1>
		<p>Put the map on a page with the shortcode <code>[citizen_water_map]</code>, for example
			<code>[citizen_water_map height="70vh" days="14"]</code>.</p>
		<form method="post" action="options.php">
			<?php settings_fields( 'cwm' ); ?>
			<table class="form-table" role="presentation">
				<tr>
					<th scope="row"><label for="cwm-approved">Approved boxes</label></th>
					<td>
						<textarea id="cwm-approved" name="<?php echo esc_attr( $name ); ?>[approved]" rows="10" cols="70" class="large-text code"><?php echo esc_textarea( $s['approved'] ); ?></textarea>
						<p class="description">One openSenseMap box ID per line, after checking its metadata. Text after <code>#</code> is a note.
							<?php echo esc_html( $count ); ?> approved now.</p>
					</td>
				</tr>
				<tr>
					<th scope="row">Unapproved boxes</th>
					<td><label><input type="checkbox" name="<?php echo esc_attr( $name ); ?>[show_unapproved]" value="1" <?php checked( $s['show_unapproved'], 1 ); ?>>
						Also show boxes with the grouptag that are not approved yet (hollow markers)</label></td>
				</tr>
				<tr>
					<th scope="row"><label for="cwm-grouptag">Grouptag</label></th>
					<td><input id="cwm-grouptag" type="text" name="<?php echo esc_attr( $name ); ?>[grouptag]" value="<?php echo esc_attr( $s['grouptag'] ); ?>" class="regular-text"></td>
				</tr>
				<tr>
					<th scope="row">Initial view</th>
					<td>
						<input type="text" name="<?php echo esc_attr( $name ); ?>[center_lat]" value="<?php echo esc_attr( $s['center_lat'] ); ?>" placeholder="latitude" size="10">
						<input type="text" name="<?php echo esc_attr( $name ); ?>[center_lng]" value="<?php echo esc_attr( $s['center_lng'] ); ?>" placeholder="longitude" size="10">
						zoom <input type="number" min="1" max="18" name="<?php echo esc_attr( $name ); ?>[zoom]" value="<?php echo esc_attr( $s['zoom'] ); ?>" style="width:5em">
						<p class="description">Leave latitude and longitude empty to zoom to the stations automatically.</p>
					</td>
				</tr>
				<tr>
					<th scope="row"><label for="cwm-days">History in the chart</label></th>
					<td><input id="cwm-days" type="number" min="1" max="30" name="<?php echo esc_attr( $name ); ?>[days]" value="<?php echo esc_attr( $s['days'] ); ?>" style="width:5em"> days</td>
				</tr>
				<tr>
					<th scope="row"><label for="cwm-lang">Language</label></th>
					<td><select id="cwm-lang" name="<?php echo esc_attr( $name ); ?>[lang]">
						<option value="nl" <?php selected( $s['lang'], 'nl' ); ?>>Nederlands</option>
						<option value="en" <?php selected( $s['lang'], 'en' ); ?>>English</option>
					</select></td>
				</tr>
			</table>
			<?php submit_button(); ?>
		</form>
	</div>
	<?php
}
