<?php
/*
Plugin Name: HomeEstimateIQ Calculators
Description: Embed HomeEstimateIQ calculators via shortcode.
Version: 1.0.3
*/
if (!defined('ABSPATH')) exit;

function heiq_asset_version($p){$a=plugin_dir_path(__FILE__).$p;return file_exists($a)?(string)filemtime($a):'1.0.3';}
function heiq_resolve_asset_path($p,$f=array()){foreach(array_merge(array($p),$f) as $c){if(file_exists(plugin_dir_path(__FILE__).$c)) return $c;}return $p;}
function heiq_asset_url($p){return plugin_dir_url(__FILE__).'assets/'.preg_replace('/^assets\//','',$p);}

function heiq_register_assets(){
  $css=heiq_resolve_asset_path('assets/css/style.css',array('assets/style.css'));
  $pricing=heiq_resolve_asset_path('assets/js/app/config/pricing-templates.js',array('assets/pricing-templates.js'));
  $defs=heiq_resolve_asset_path('assets/js/app/config/calculator-definitions.js',array('assets/calculator-definitions.js'));
  $engine=heiq_resolve_asset_path('assets/js/app/core/calculator-engine.js',array('assets/calculator-engine.js'));
  $store=heiq_resolve_asset_path('assets/js/app/services/dashboard-storage-service.js',array('assets/dashboard-storage-service.js'));
  $repo=heiq_resolve_asset_path('assets/js/app/services/projects-repository-service.js',array('assets/projects-repository-service.js'));
  $quote=heiq_resolve_asset_path('assets/js/app/services/contractor-quote-analysis-service.js',array('assets/contractor-quote-analysis-service.js'));
  $pdf=heiq_resolve_asset_path('assets/js/app/services/pdf-generation-service.js',array('assets/pdf-generation-service.js'));
  $app=heiq_resolve_asset_path('assets/js/app/components/calculator-app.js',array('assets/calculator-app.js'));
  $render=heiq_resolve_asset_path('assets/js/app/components/calculator-page-renderer.js',array('assets/calculator-page-renderer.js'));
  $save=heiq_resolve_asset_path('assets/js/project-save.js',array('assets/project-save.js'));
  $boot=heiq_resolve_asset_path('assets/js/wp-calculator-bootstrap.js',array('assets/wp-calculator-bootstrap.js'));

  wp_register_style('heiq-style',heiq_asset_url($css),array(),heiq_asset_version($css));
  wp_register_script('heiq-pricing',heiq_asset_url($pricing),array(),heiq_asset_version($pricing),true);
  wp_register_script('heiq-definitions',heiq_asset_url($defs),array('heiq-pricing'),heiq_asset_version($defs),true);
  wp_register_script('heiq-engine',heiq_asset_url($engine),array('heiq-definitions'),heiq_asset_version($engine),true);
  wp_register_script('heiq-dashboard-storage',heiq_asset_url($store),array('heiq-engine'),heiq_asset_version($store),true);
  wp_register_script('heiq-projects-repo',heiq_asset_url($repo),array('heiq-dashboard-storage'),heiq_asset_version($repo),true);
  wp_register_script('heiq-quote-analysis',heiq_asset_url($quote),array('heiq-projects-repo'),heiq_asset_version($quote),true);
  wp_register_script('heiq-pdf',heiq_asset_url($pdf),array('heiq-quote-analysis'),heiq_asset_version($pdf),true);
  wp_register_script('heiq-app',heiq_asset_url($app),array('heiq-pdf'),heiq_asset_version($app),true);
  wp_register_script('heiq-renderer',heiq_asset_url($render),array('heiq-app'),heiq_asset_version($render),true);
  wp_register_script('heiq-project-save',heiq_asset_url($save),array('heiq-renderer'),heiq_asset_version($save),true);
  wp_register_script('heiq-wp-bootstrap',heiq_asset_url($boot),array('heiq-project-save'),heiq_asset_version($boot),true);
}
add_action('wp_enqueue_scripts','heiq_register_assets');

function heiq_calculator_shortcode($atts){
  $atts=shortcode_atts(array('id'=>'bathroom-remodel'),$atts,'heiq_calculator');
  $calculator_id = sanitize_key(str_replace('_','-',(string)$atts['id']));
  if ($calculator_id === '') $calculator_id = 'bathroom-remodel';
  wp_enqueue_style('heiq-style'); wp_enqueue_script('heiq-pricing'); wp_enqueue_script('heiq-definitions'); wp_enqueue_script('heiq-engine');
  wp_enqueue_script('heiq-dashboard-storage'); wp_enqueue_script('heiq-projects-repo'); wp_enqueue_script('heiq-quote-analysis'); wp_enqueue_script('heiq-pdf');
  wp_enqueue_script('heiq-app'); wp_enqueue_script('heiq-renderer'); wp_enqueue_script('heiq-project-save');
  wp_add_inline_script('heiq-wp-bootstrap','window.HEIQ_CALCULATOR_ID = '.wp_json_encode($calculator_id).';','before'); wp_enqueue_script('heiq-wp-bootstrap');
  return '<div class="heiq-embed"><main id="calculator-content"><section class="section-card" style="margin-top: 1rem;"><h2>Loading calculator...</h2><p>If this stays blank, open your browser console for a HomeEstimateIQ error message.</p></section></main></div>';
}
add_shortcode('heiq_calculator','heiq_calculator_shortcode');
