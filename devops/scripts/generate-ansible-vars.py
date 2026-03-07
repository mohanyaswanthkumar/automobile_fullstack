#!/usr/bin/env python3
"""
Merges Terraform JSON outputs + secrets.yml → single Ansible vars file.
Called by Jenkins after terraform apply.
"""
import json, argparse, yaml

def main():
    p = argparse.ArgumentParser()
    p.add_argument('--tf-output', required=True)
    p.add_argument('--secrets',   required=True)
    p.add_argument('--output',    required=True)
    a = p.parse_args()

    with open(a.tf_output) as f:
        tf = json.load(f)

    with open(a.secrets) as f:
        secrets = yaml.safe_load(f)

    vars = {}

    # IPs
    ips = tf.get('all_ips', {}).get('value', {})
    vars['service_registry_ip'] = ips.get('service_registry', '')
    vars['api_gateway_ip']      = ips.get('api_gateway', '')
    vars['user_service_ip']     = ips.get('userservice', '')
    vars['vehicle_service_ip']  = ips.get('vehicleservice', '')
    vars['cart_service_ip']     = ips.get('cartservice', '')
    vars['order_service_ip']    = ips.get('orderservice', '')
    vars['service_request_ip']  = ips.get('servicerequest', '')
    vars['prometheus_ip']       = ips.get('prometheus', '')
    vars['grafana_ip']          = ips.get('grafana', '')

    # RDS endpoints
    eps = tf.get('all_rds_endpoints', {}).get('value', {})
    vars['rds_users_endpoint']       = eps.get('users', '')
    vars['rds_vehicles_endpoint']    = eps.get('vehicles', '')
    vars['rds_cart_endpoint']        = eps.get('cart', '')
    vars['rds_orders_endpoint']      = eps.get('orders', '')
    vars['rds_service_req_endpoint'] = eps.get('service_requests', '')

    # Secrets override anything from Terraform
    vars.update(secrets)

    with open(a.output, 'w') as f:
        yaml.dump(vars, f, default_flow_style=False)

    print(f"Wrote {len(vars)} vars to {a.output}")

if __name__ == '__main__':
    main()
