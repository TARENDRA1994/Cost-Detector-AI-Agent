import boto3
from botocore.exceptions import ClientError, NoCredentialsError

def get_all_account_resources(region_name: str = 'us-east-1'):
    try:
        resources = []
        
        # 1. EC2 Instances
        ec2 = boto3.client('ec2', region_name=region_name)
        instances_resp = ec2.describe_instances()
        for res in instances_resp.get('Reservations', []):
            for inst in res.get('Instances', []):
                resources.append({
                    "service": "EC2",
                    "id": inst['InstanceId'],
                    "type": inst['InstanceType'],
                    "state": inst['State']['Name']
                })
                
        # 2. EBS Volumes
        volumes_resp = ec2.describe_volumes()
        for vol in volumes_resp.get('Volumes', []):
            resources.append({
                "service": "EBS",
                "id": vol['VolumeId'],
                "size_gb": vol['Size'],
                "state": vol['State']
            })
            
        # 3. Elastic IPs
        eips_resp = ec2.describe_addresses()
        for eip in eips_resp.get('Addresses', []):
            resources.append({
                "service": "ElasticIP",
                "ip": eip['PublicIp'],
                "associated": 'AssociationId' in eip
            })

        # 4. RDS Instances
        rds = boto3.client('rds', region_name=region_name)
        rds_resp = rds.describe_db_instances()
        for db in rds_resp.get('DBInstances', []):
            resources.append({
                "service": "RDS",
                "id": db['DBInstanceIdentifier'],
                "class": db['DBInstanceClass'],
                "status": db['DBInstanceStatus']
            })

        # 5. S3 Buckets (Global, but we fetch them once)
        s3 = boto3.client('s3')
        s3_resp = s3.list_buckets()
        for bucket in s3_resp.get('Buckets', []):
            resources.append({
                "service": "S3",
                "name": bucket['Name']
            })

        return {"status": "success", "resources": resources}

    except NoCredentialsError:
        return {"status": "error", "message": "AWS credentials not found. Please configure AWS CLI or .env."}
    except ClientError as e:
        return {"status": "error", "message": str(e)}
    except Exception as e:
        return {"status": "error", "message": str(e)}
